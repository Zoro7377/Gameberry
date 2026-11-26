package com.rivalryarena.websocket;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;

import java.io.IOException;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class GameSocketHandler extends TextWebSocketHandler {

    private final ObjectMapper mapper = new ObjectMapper();
    private final Map<String, WebSocketSession> sessions = new ConcurrentHashMap<>();
    private final Map<String, Map<String, String>> sessionUsers = new ConcurrentHashMap<>();

    @Autowired
    private RoomRegistry roomRegistry;

    @Override
    public void afterConnectionEstablished(WebSocketSession session) throws Exception {
        sessions.put(session.getId(), session);

        // Engine.IO / Socket.IO handshake response if query contains EIO
        String uri = session.getUri() != null ? session.getUri().toString() : "";
        if (uri.contains("EIO=")) {
            String handshake = "0{\"sid\":\"" + session.getId() + "\",\"upgrades\":[],\"pingInterval\":25000,\"pingTimeout\":20000}";
            session.sendMessage(new TextMessage(handshake));
            session.sendMessage(new TextMessage("40{\"sid\":\"" + session.getId() + "\"}"));
        }
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) throws Exception {
        String sid = session.getId();
        sessions.remove(sid);
        sessionUsers.remove(sid);

        Optional<Room> roomOpt = roomRegistry.findRoomBySessionId(sid);
        if (roomOpt.isPresent()) {
            Room room = roomOpt.get();
            String otherSid = sid.equals(room.getHostSessionId()) ? room.getGuestSessionId() : room.getHostSessionId();
            if (otherSid != null) {
                emitTo(otherSid, "opponent-disconnected", Map.of("roomCode", room.getCode(), "message", "Opponent disconnected"));
                emitTo(otherSid, "room-closed", Map.of("reason", "Opponent left the room"));
            }
            roomRegistry.removeRoom(room.getCode());
        }
    }

    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) throws Exception {
        String payload = message.getPayload().trim();

        // 1. Engine.IO ping/pong
        if ("2".equals(payload)) {
            session.sendMessage(new TextMessage("3"));
            return;
        }

        String event = null;
        Object data = null;
        String ackId = null;

        // 2. Parse Socket.io framing: 42["event", data]
        //    Socket.IO prepends an optional numeric ack id for emits that pass a
        //    callback on the client: 421["create-room", {...}]. The old parser
        //    only accepted the "42[" prefix, so every ack-based emit (create-room,
        //    join-room, leave-room) was silently dropped.
        if (payload.startsWith("42")) {
            String body = payload.substring(2);
            int ackEnd = 0;
            while (ackEnd < body.length() && Character.isDigit(body.charAt(ackEnd))) {
                ackEnd++;
            }
            if (ackEnd > 0) {
                ackId = body.substring(0, ackEnd);
                body = body.substring(ackEnd);
            }
            try {
                List<?> list = mapper.readValue(body, List.class);
                if (list != null && !list.isEmpty()) {
                    event = String.valueOf(list.get(0));
                    if (list.size() > 1) {
                        data = list.get(1);
                    }
                }
            } catch (Exception ignored) {}
        } else if (payload.startsWith("{")) {
            // Standard JSON framing: {"event": "...", "data": ...}
            try {
                Map<?, ?> map = mapper.readValue(payload, Map.class);
                event = String.valueOf(map.get("event"));
                data = map.get("data");
            } catch (Exception ignored) {}
        }

        if (event == null) return;

        handleEvent(session, event, data, ackId);
    }

    @SuppressWarnings("unchecked")
    private void handleEvent(WebSocketSession session, String event, Object rawData, String ackId) {
        String sid = session.getId();
        Map<String, Object> data = rawData instanceof Map ? (Map<String, Object>) rawData : new HashMap<>();

        switch (event) {
            case "set-user": {
                Map<String, String> user = new HashMap<>();
                user.put("id", String.valueOf(data.get("userId")));
                user.put("username", String.valueOf(data.get("username")));
                sessionUsers.put(sid, user);
                break;
            }

            case "create-room": {
                Map<String, String> user = sessionUsers.getOrDefault(sid, Map.of("id", "host", "username", "Host"));
                Map<String, Object> config = (Map<String, Object>) data.get("seriesConfig");
                if (config == null) config = data;
                String hostName = data.containsKey("hostName")
                        ? String.valueOf(data.get("hostName"))
                        : user.get("username");

                Room room = roomRegistry.createRoom(sid, user.get("id"), hostName, config);
                Map<String, Object> ack = new HashMap<>();
                ack.put("success", true);
                ack.put("room", room.toMap());
                sendAck(session, ackId, ack);
                emitTo(sid, "room-updated", Map.of("room", room.toMap()));
                break;
            }

            case "join-room": {
                String code = String.valueOf(data.get("code")).toUpperCase();
                Map<String, String> user = sessionUsers.getOrDefault(sid, Map.of("id", "guest", "username", "Guest"));
                String guestName = data.containsKey("guestName") ? String.valueOf(data.get("guestName")) : user.get("username");

                Optional<Room> roomOpt = roomRegistry.getRoom(code);
                if (roomOpt.isEmpty()) {
                    sendAck(session, ackId, Map.of("success", false, "error", "Room not found"));
                    emitTo(sid, "error", Map.of("message", "Room not found"));
                    return;
                }

                Room room = roomOpt.get();
                if (room.getGuestSessionId() != null) {
                    sendAck(session, ackId, Map.of("success", false, "error", "Room is already full"));
                    emitTo(sid, "error", Map.of("message", "Room is already full"));
                    return;
                }

                room.setGuestSessionId(sid);
                room.setGuestUserId(user.get("id"));
                room.setGuestUsername(guestName);
                room.setStatus("active");

                Map<String, Object> ack = new HashMap<>();
                ack.put("success", true);
                ack.put("room", room.toMap());
                sendAck(session, ackId, ack);

                // Broadcast room-updated to both host and guest
                emitTo(room.getHostSessionId(), "room-updated", Map.of("room", room.toMap()));
                emitTo(sid, "room-updated", Map.of("room", room.toMap()));

                // Trigger synchronized match countdown (3 seconds)
                long seed = System.currentTimeMillis();
                Map<String, Object> countdownData = Map.of(
                        "room", room.toMap(),
                        "countdownSec", 3,
                        "seed", seed
                );
                emitTo(room.getHostSessionId(), "match-countdown-start", countdownData);
                emitTo(sid, "match-countdown-start", countdownData);
                break;
            }

            case "move": {
                String roomCode = String.valueOf(data.get("roomCode"));
                roomRegistry.getRoom(roomCode).ifPresent(room -> {
                    String opponentSid = sid.equals(room.getHostSessionId()) ? room.getGuestSessionId() : room.getHostSessionId();
                    if (opponentSid != null) {
                        emitTo(opponentSid, "opponent-move", data);
                    }
                });
                break;
            }

            case "progress": {
                String roomCode = String.valueOf(data.get("roomCode"));
                roomRegistry.getRoom(roomCode).ifPresent(room -> {
                    String opponentSid = sid.equals(room.getHostSessionId()) ? room.getGuestSessionId() : room.getHostSessionId();
                    if (opponentSid != null) {
                        emitTo(opponentSid, "opponent-progress", data);
                    }
                });
                break;
            }

            case "rematch-request": {
                String roomCode = String.valueOf(data.get("roomCode"));
                Map<String, String> user = sessionUsers.getOrDefault(sid, Map.of("username", "Opponent"));
                roomRegistry.getRoom(roomCode).ifPresent(room -> {
                    String opponentSid = sid.equals(room.getHostSessionId()) ? room.getGuestSessionId() : room.getHostSessionId();
                    if (opponentSid != null) {
                        // Must match the client listener (`rematch-offered`).
                        emitTo(opponentSid, "rematch-offered", Map.of("from", user.get("username")));
                    }
                });
                sendAck(session, ackId, Map.of("success", true));
                break;
            }

            case "rematch-accept": {
                String roomCode = String.valueOf(data.get("roomCode"));
                roomRegistry.getRoom(roomCode).ifPresent(room -> {
                    long seed = System.currentTimeMillis();
                    Map<String, Object> rematchData = Map.of("seed", seed, "message", "Rematch accepted!");
                    // Must match the client listener (`rematch-start`).
                    if (room.getHostSessionId() != null) emitTo(room.getHostSessionId(), "rematch-start", rematchData);
                    if (room.getGuestSessionId() != null) emitTo(room.getGuestSessionId(), "rematch-start", rematchData);
                });
                sendAck(session, ackId, Map.of("success", true));
                break;
            }

            case "result": {
                String roomCode = String.valueOf(data.get("roomCode"));
                roomRegistry.getRoom(roomCode).ifPresent(room -> {
                    String opponentSid = sid.equals(room.getHostSessionId()) ? room.getGuestSessionId() : room.getHostSessionId();
                    if (opponentSid != null) {
                        emitTo(opponentSid, "opponent-result", data);
                    }
                });
                sendAck(session, ackId, Map.of("success", true));
                break;
            }

            case "leave-room": {
                String roomCode = String.valueOf(data.get("code"));
                roomRegistry.getRoom(roomCode).ifPresent(room -> {
                    String otherSid = sid.equals(room.getHostSessionId()) ? room.getGuestSessionId() : room.getHostSessionId();
                    if (otherSid != null) {
                        emitTo(otherSid, "room-closed", Map.of("reason", "Opponent left the room"));
                    }
                    roomRegistry.removeRoom(roomCode);
                });
                sendAck(session, ackId, Map.of("success", true));
                break;
            }
        }
    }

    public void emitTo(String sessionId, String event, Object data) {
        if (sessionId == null) return;
        WebSocketSession session = sessions.get(sessionId);
        if (session != null && session.isOpen()) {
            try {
                String json = mapper.writeValueAsString(data);
                // Send exactly one Socket.io framed packet 42["event", data].
                // The previous implementation also sent a raw JSON object, which
                // socket.io-client cannot parse and which caused duplicate/parse
                // errors on the client.
                String framed = "42[\"" + event + "\"," + json + "]";
                session.sendMessage(new TextMessage(framed));
            } catch (IOException ignored) {}
        }
    }

    /**
     * Reply to a Socket.IO emit that supplied an acknowledgement callback.
     * Wire format: 43<ackId>[<payload>]
     */
    private void sendAck(WebSocketSession session, String ackId, Object payload) {
        if (session == null || ackId == null || !session.isOpen()) return;
        try {
            String json = mapper.writeValueAsString(payload);
            session.sendMessage(new TextMessage("43" + ackId + "[" + json + "]"));
        } catch (IOException ignored) {}
    }
}
