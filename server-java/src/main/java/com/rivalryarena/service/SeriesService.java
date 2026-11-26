package com.rivalryarena.service;

import com.rivalryarena.model.MatchRecord;
import com.rivalryarena.model.RivalryTitle;
import com.rivalryarena.model.User;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Date;
import java.util.List;
import java.util.Optional;

@Service
public class SeriesService {

    @Autowired
    private DataStoreService dataStore;

    @Autowired
    private TitleRulesService titleRules;

    public MatchRecord recordMatchResult(MatchRecord match) {
        normalizePlayers(match);

        String winnerId = match.getWinnerId();
        String loserId = match.getLoserId();

        // Derive the loser from the player list when only the winner was sent.
        if (winnerId != null && (loserId == null || loserId.isEmpty()) && match.getPlayers() != null) {
            for (MatchRecord.PlayerInfo player : match.getPlayers()) {
                if (player != null && player.getId() != null && !winnerId.equals(player.getId())) {
                    loserId = player.getId();
                    match.setLoserId(loserId);
                    if (match.getLoserName() == null) {
                        match.setLoserName(player.getUsername());
                    }
                    break;
                }
            }
        }

        // 1. Update user win/loss statistics
        if (winnerId != null) {
            Optional<User> winUserOpt = dataStore.findUserById(winnerId);
            winUserOpt.ifPresent(u -> {
                u.setWins(u.getWins() + 1);
                dataStore.saveUser(u);
            });
        }
        if (loserId != null) {
            Optional<User> loseUserOpt = dataStore.findUserById(loserId);
            loseUserOpt.ifPresent(u -> {
                u.setLosses(u.getLosses() + 1);
                dataStore.saveUser(u);
            });
        }

        // 2. Title processing if match had titleMode = true
        if (match.isTitleMode() && winnerId != null && loserId != null) {
            String pairKey = TitleRulesService.getPairKey(winnerId, loserId);
            Optional<RivalryTitle> existingTitleOpt = dataStore.findActiveTitleByPairKey(pairKey);

            if (existingTitleOpt.isPresent()) {
                RivalryTitle existing = existingTitleOpt.get();
                // Check if loser conquered the former winner (Reclaimed!)
                if (existing.getWinnerId().equals(loserId)) {
                    existing.setStatus("reclaimed");
                    existing.setReclaimedAt(new Date());
                    dataStore.saveTitle(existing);
                } else if (existing.getWinnerId().equals(winnerId)) {
                    // Winner won again -> refresh 7-day duration
                    existing.setExpiresAt(new Date(System.currentTimeMillis() + TitleRulesService.TITLE_DURATION_MS));
                    dataStore.saveTitle(existing);
                    match.setTitleAwarded(true);
                }
            }

            // Mint new title if not just refreshed
            if (!match.isTitleAwarded()) {
                List<MatchRecord.RoundRecord> rounds = match.getRounds();
                String firstGameId = (rounds == null || rounds.isEmpty()) ? "battle-arena" : rounds.get(0).getGameId();
                String gameName = prettyGameName(firstGameId);
                RivalryTitle newTitle = titleRules.mintTitle(
                        winnerId, match.getWinnerName(),
                        loserId, match.getLoserName(),
                        firstGameId, gameName,
                        match.getSeriesScore(), match.getSeriesScore(),
                        match.getSeriesId()
                );
                if (newTitle != null) {
                    dataStore.saveTitle(newTitle);
                    match.setTitleAwarded(true);
                }
            }
        }

        return dataStore.saveMatch(match);
    }

    /** Fill in player ids/names from the players list when a field is missing. */
    private void normalizePlayers(MatchRecord match) {
        if (match.getPlayers() == null) {
            match.setPlayers(new java.util.ArrayList<>());
            return;
        }
        for (MatchRecord.PlayerInfo player : match.getPlayers()) {
            if (player == null) continue;
            if (player.getId() == null || player.getId().isEmpty()) {
                // Some clients only send the display name.
                if (player.getUsername() != null) {
                    player.setId(player.getUsername());
                }
            }
        }
    }

    private static String prettyGameName(String gameId) {
        if (gameId == null || gameId.isEmpty()) return "Battle Arena";
        String[] parts = gameId.split("-");
        StringBuilder sb = new StringBuilder();
        for (String part : parts) {
            if (part.isEmpty()) continue;
            if (sb.length() > 0) sb.append(' ');
            sb.append(Character.toUpperCase(part.charAt(0)));
            if (part.length() > 1) sb.append(part.substring(1));
        }
        return sb.length() == 0 ? "Battle Arena" : sb.toString();
    }
}
