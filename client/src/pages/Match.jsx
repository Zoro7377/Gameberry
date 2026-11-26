// client/src/pages/Match.jsx — Main Battleground & Series Orchestrator
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { createSeries, recordRound, nextGame, seriesWinner } from '../core/series.js';
import { createStopwatch, createCountdown } from '../core/stopwatch.js';
import { getGame } from '../engines/registry.js';
import { useSound } from '../audio/SoundContext.jsx';
import api from '../net/api.js';
import { saveRivalryResult } from '../core/rivalryStorage.js';
import { saveMatchRecord } from '../core/matchHistoryStorage.js';
import { recordGameResult } from '../core/personalBestStorage.js';

import SeriesScore from '../components/SeriesScore.jsx';
import Countdown321 from '../components/Countdown321.jsx';
import HandoverScreen from '../components/HandoverScreen.jsx';
import CrushedStamp from '../components/CrushedStamp.jsx';
import LoserFlash from '../components/LoserFlash.jsx';
import DSAInspector from '../components/DSAInspector.jsx';
import Timer from '../components/Timer.jsx';
import { TABLE_COPY } from '../content/tableCopy.js';
import { Icon } from '../components/AppIcon.jsx';

// Game View Components (Pure Solo + 1v1 Versus)
import TicTacToeView from '../games/TicTacToeView.jsx';
import ConnectFourView from '../games/ConnectFourView.jsx';
import MemoryView from '../games/MemoryView.jsx';
import MinesweeperView from '../games/MinesweeperView.jsx';
import SudokuView from '../games/SudokuView.jsx';
import SpeedSudokuView from '../games/SpeedSudokuView.jsx';
import Game2048View from '../games/Game2048View.jsx';

export default function Match() {
  const location = useLocation();
  const navigate = useNavigate();
  const params = useParams();
  const { playSound } = useSound();

  const urlGameId = params.gameId;
  const isUrlSolo = urlGameId ? getGame(urlGameId).modeType === 'solo' : false;

  const rawConfig = location.state || {
    format: 1,
    titleMode: false,
    games: [urlGameId || 'tic-tac-toe'],
    players: isUrlSolo
      ? [{ id: 'p1', username: 'Player 1' }]
      : [
          { id: 'p1', username: 'Player 1' },
          { id: 'bot_med', username: 'RoboRival MEDIUM', isBot: true, botDifficulty: 'medium' },
        ],
    isSolo: isUrlSolo,
  };

  const isSolo = Boolean(rawConfig.isSolo);
  const myPlayerIndex = 0;
  const isBotOpponent = Boolean(rawConfig.players?.[1]?.isBot);
  const speedSudokuSize = Number(rawConfig.speedSudokuSize) === 6 ? 6 : 4;
  const [speedSudokuTimeMs, setSpeedSudokuTimeMs] = useState(() => {
    const configured = Number(rawConfig.speedSudokuTimeMs);
    return configured > 0 ? configured : speedSudokuSize === 6 ? 120000 : 60000;
  });
  const matchBotDifficulty = rawConfig.botDifficulty || rawConfig.players?.[1]?.botDifficulty || 'medium';

  const config = {
    ...rawConfig,
    format: isSolo ? 1 : rawConfig.format || 1,
    games: rawConfig.games?.length ? rawConfig.games : ['tic-tac-toe'],
    titleMode: isBotOpponent || isSolo ? false : Boolean(rawConfig.titleMode),
    speedSudokuSize,
    speedSudokuTimeMs,
    botDifficulty: matchBotDifficulty,
  };

  const [series, setSeries] = useState(() => createSeries(config));
  const [roundPhase, setRoundPhase] = useState('countdown'); // 'countdown', 'playing', 'round-end', 'series-end'

  const initialGameId = nextGame(series) || config.games[0] || 'tic-tac-toe';
  const [currentGameId, setCurrentGameId] = useState(initialGameId);
  const gameMeta = getGame(currentGameId);

  // Dynamic Browser Tab Title
  useEffect(() => {
    const game = getGame(currentGameId);
    document.title = `Gameberry — Play ${game.name}`;
  }, [currentGameId]);
  const [engineInstance, setEngineInstance] = useState(() => getGame(initialGameId).engine);
  const [engineState, setEngineState] = useState(() => {
    const game = getGame(initialGameId);
    const roundSeed = config.seed || Date.now();
    if (initialGameId === 'speed-sudoku') {
      return game.engine.create(roundSeed, { size: speedSudokuSize, timeLimitMs: speedSudokuTimeMs });
    }
    return game.engine.create(roundSeed);
  });

  const [winnerOverlay, setWinnerOverlay] = useState(null); // 'crushed', 'loser', null
  const [autoPlay, setAutoPlay] = useState(Boolean(rawConfig.autoPlay)); // Solo bot demo / ghost runner
  const [speedGridSize, setSpeedGridSize] = useState(speedSudokuSize);
  // Minesweeper race: bot plays its own board; local 2P runs two seeded legs.
  const [botBoardState, setBotBoardState] = useState(null);
  const [botProgress, setBotProgress] = useState(0);
  const [handoverPending, setHandoverPending] = useState(false);
  const raceLegRef = useRef(0);
  const raceLegResultsRef = useRef([]);
  const raceSeedRef = useRef(null);

  // Stopwatch / timer ref
  const stopwatchRef = useRef(createStopwatch());
  const countdownRef = useRef(null);
  // Guards a round from being scored twice (e.g. duplicate finish callbacks).
  const roundResolvedRef = useRef(false);
  // Always call the latest finish handler from effects and timers.
  const handleRoundFinishRef = useRef(() => {});
  // Persistent per-round bot memory (Memory Card Flip remembers seen cards).
  const botMemoryRef = useRef({});
  // Wall-clock start of the series, used for match duration.
  const seriesStartRef = useRef(null);

  // Load and start new round
  const startRound = useCallback((gameId) => {
    const game = getGame(gameId);
    setEngineInstance(game.engine);
    // A draw replay keeps the same round number, so fold drawRetries into the
    // seed to guarantee the replayed board is not identical.
    const roundSeed = (config.seed || Date.now()) + series.round * 100 + series.drawRetries * 101;

    let initial = null;
    const engineOptions = {
      startingPlayer: series.startingPlayer,
      size: speedGridSize,
      timeLimitMs: speedSudokuTimeMs,
    };
    if (gameId === 'speed-sudoku') {
      countdownRef.current = createCountdown(speedSudokuTimeMs);
      initial = game.engine.create(roundSeed, engineOptions);
      countdownRef.current.start();
    } else {
      stopwatchRef.current.reset();
      initial = game.engine.create(roundSeed, engineOptions);
      stopwatchRef.current.start();
    }

    roundResolvedRef.current = false;
    botMemoryRef.current = { nextMoveAt: 0 };
    raceSeedRef.current = roundSeed;
    raceLegRef.current = 0;
    raceLegResultsRef.current = [];
    setHandoverPending(false);
    if (isBotOpponent && game.format === 'race') {
      const botBoard = game.engine.create(roundSeed);
      setBotBoardState(botBoard);
      setBotProgress(game.engine.status(botBoard).progress);
    } else {
      setBotBoardState(null);
      setBotProgress(0);
    }
    if (!seriesStartRef.current) seriesStartRef.current = Date.now();

    setEngineState(initial);
    setRoundPhase('playing');
  }, [config.seed, series.round, series.drawRetries, series.startingPlayer, speedGridSize, speedSudokuTimeMs, isBotOpponent]);

  // Restart the whole local match / series with a fresh board.
  const resetAndRestartMatch = useCallback(() => {
    setWinnerOverlay(null);
    roundResolvedRef.current = false;
    botMemoryRef.current = { nextMoveAt: 0 };
    seriesStartRef.current = null;
    setBotBoardState(null);
    setBotProgress(0);
    setHandoverPending(false);
    raceLegRef.current = 0;
    raceLegResultsRef.current = [];
    const freshSeries = createSeries(config);
    setSeries(freshSeries);
    const firstGame = nextGame(freshSeries) || config.games?.[0] || 'tic-tac-toe';
    setCurrentGameId(firstGame);

    // Pre-initialize fresh engine state for the new match
    const game = getGame(firstGame);
    setEngineInstance(game.engine);
    const roundSeed = Date.now();
    const initial =
      firstGame === 'speed-sudoku'
        ? game.engine.create(roundSeed, { size: speedGridSize, timeLimitMs: speedSudokuTimeMs })
        : game.engine.create(roundSeed);
    setEngineState(initial);
    setRoundPhase('countdown');
  }, [config, speedGridSize, speedSudokuTimeMs]);

  // Handle engine action from the local UI or bot
  const handleEngineAction = useCallback((action) => {
    if (!engineInstance || !engineState) return;
    if (roundResolvedRef.current) return;

    // Normalize action object in case type is omitted
    let normalized = action;
    if (action && !action.type) {
      if (action.row !== undefined && action.col !== undefined && action.val !== undefined) {
        normalized = { type: 'move', ...action };
      } else if (action.row !== undefined && action.col !== undefined) {
        normalized = { type: 'move', ...action };
      } else if (action.col !== undefined) {
        normalized = { type: 'drop', ...action };
      } else if (action.index !== undefined) {
        normalized = { type: 'flip', ...action };
      } else if (action.dir !== undefined) {
        normalized = { type: 'move', ...action };
      }
    }

    const result = engineInstance.apply(engineState, normalized);
    const nextState = (result && result.state) ? result.state : result;
    const events = (result && result.events) || [];

    if (!nextState) return;
    setEngineState({ ...nextState });

    // Play sounds mapped to events
    for (const evt of events) {
      if (evt.type === 'win') playSound('win_nikal');
      else if (evt.type === 'loss') playSound('loss_khatam');
      else if (evt.type === 'combo') playSound('combo_hype');
      else if (evt.type === 'move') playSound('slide');
    }

    // Check round status
    const currentStatus = engineInstance.status(nextState);
    if (
      currentStatus &&
      (currentStatus.phase === 'won' ||
        currentStatus.phase === 'lost' ||
        currentStatus.phase === 'draw' ||
        currentStatus.phase === 'finished' ||
        currentStatus.phase === 'dnf')
    ) {
      handleRoundFinish(currentStatus, nextState);
    }
  }, [engineInstance, engineState, currentGameId, playSound, series]);

  const handleRoundFinish = (status, finalState = engineState) => {
    if (roundResolvedRef.current) return;
    roundResolvedRef.current = true;

    if (countdownRef.current) countdownRef.current.pause();
    else stopwatchRef.current.pause();

    // Speed Sudoku is timed by the countdown; every other mode uses the stopwatch.
    const elapsedMs = countdownRef.current
      ? countdownRef.current.elapsed()
      : stopwatchRef.current.elapsed();

    let roundWinner = null;
    const game = getGame(currentGameId);
    if (isSolo) {
      const solved =
        status.phase === 'won' || (status.phase === 'finished' && status.winner === 'self');
      roundWinner = status.phase === 'draw' ? 'draw' : solved ? 0 : 1;
    } else if (status.phase === 'won') {
      // Race engines report winner 'self'; the local seat can be host or guest.
      const selfIndex = game.format === 'race'
        ? myPlayerIndex
        : finalState.currentPlayer === 1 ? 1 : 0;
      roundWinner =
        typeof status.winner === 'number'
          ? status.winner
          : selfIndex;
    } else if (status.phase === 'lost' || status.phase === 'dnf') {
      const loserIndex = game.format === 'race'
        ? myPlayerIndex
        : finalState.currentPlayer === 0 || finalState.currentPlayer === 1
          ? finalState.currentPlayer
          : myPlayerIndex;
      roundWinner = 1 - loserIndex;
    } else if (status.phase === 'draw') {
      roundWinner = 'draw';
    } else if (status.phase === 'finished') {
      roundWinner = status.winner;
    }

    let playerCleared = roundWinner === 0;
    let recordTimeMs = elapsedMs;

    // Local 2P race: leg 1 pauses at the handover; leg 2 decides the round.
    if (!isBotOpponent && !isSolo && game.format === 'race') {
      const legWon = status.phase === 'won';
      if (raceLegRef.current === 0) {
        raceLegResultsRef.current = [{ won: legWon, elapsedMs }];
        setHandoverPending(true);
        setRoundPhase('handover');
        return;
      }
      const firstLeg = raceLegResultsRef.current[0] || { won: false, elapsedMs: Infinity };
      playerCleared = firstLeg.won;
      recordTimeMs = firstLeg.elapsedMs;
      if (!firstLeg.won && !legWon) roundWinner = 'draw';
      else if (firstLeg.won !== legWon) roundWinner = firstLeg.won ? 0 : 1;
      else roundWinner = firstLeg.elapsedMs <= elapsedMs ? 0 : 1;
    }

    if (isBotOpponent && game.format === 'race' && status.botLost) {
      playerCleared = false;
    }

    // Personal bests are per round, so each game in a series is recorded with its own id.
    recordGameResult({
      gameId: currentGameId,
      gameName: game.name,
      score: finalState?.score || 0,
      timeMs: recordTimeMs,
      won: playerCleared,
    });

    const roundResult = {
      game: currentGameId,
      winner: roundWinner,
      time: elapsedMs,
    };

    const nextSeries = recordRound(series, roundResult);
    setSeries(nextSeries);

    if (nextSeries.complete) {
      handleSeriesComplete(nextSeries, { status, elapsedMs, finalState });
    } else {
      setRoundPhase('round-end');
    }
  };
  handleRoundFinishRef.current = handleRoundFinish;

  const handleSeriesComplete = async (completedSeries, context = {}) => {
    const { status = {}, elapsedMs = 0, finalState = engineState } = context;
    setRoundPhase('series-end');
    const winnerIdx = seriesWinner(completedSeries);
    const userWon = winnerIdx === myPlayerIndex;
    const isTitleMatch = !isBotOpponent && !isSolo && Boolean(config.titleMode);
    const opponentPlayer = config.players ? config.players[1 - myPlayerIndex] : null;
    const seriesDurationSec = Math.max(
      1,
      Math.round((Date.now() - (seriesStartRef.current || Date.now())) / 1000)
    );

    // In Solo mode: record the actual outcome (a lost 2048 / timed-out Sudoku is not a win).
    if (isSolo) {
      const soloSolved =
        status.phase === 'won' || (status.phase === 'finished' && status.winner === 'self');
      if (soloSolved) playSound('win_nikal');
      else playSound('loss_khatam');

      saveMatchRecord({
        gameName: getGame(currentGameId)?.name || 'Solo Puzzle',
        gameId: currentGameId,
        opponentName: 'Solo Practice',
        opponentType: 'solo',
        isTitleMatch: false,
        won: soloSolved,
        score: soloSolved
          ? currentGameId === '2048'
            ? `${finalState?.score || 0} pts`
            : 'Completed'
          : status.phase === 'dnf'
          ? 'Timed out (DNF)'
          : 'Not completed',
        durationSec: seriesDurationSec,
      });
      return;
    }

    // Record every 1v1 match (bot, local rival, title) to user's local Match History
    saveMatchRecord({
      gameName: getGame(currentGameId)?.name || 'Battle Arena',
      gameId: currentGameId,
      opponentName: opponentPlayer?.username || (isBotOpponent ? 'RoboRival' : 'Opponent'),
      opponentType: isBotOpponent ? 'bot' : 'human',
      isTitleMatch,
      won: userWon,
      score: `${completedSeries.wins[0]} - ${completedSeries.wins[1]}`,
      durationSec: seriesDurationSec,
    });

    // In 1v1: Sound & Overlays
    if (userWon) {
      playSound('win_nikal');
      // STRICT: CRUSHED! 7-day title overlay appears ONLY when titleMode was explicitly enabled in 1v1 Human match
      if (isTitleMatch) {
        setWinnerOverlay('crushed');
      }
    } else if (winnerIdx !== null && winnerIdx !== 'draw') {
      playSound('loss_khatam');
      // STRICT: Loser flash overlay appears ONLY in human-vs-human title matches
      if (isTitleMatch) {
        setWinnerOverlay('loser');
      }
    }

    // STRICT: Save 7-Day Rivalry Title ONLY if Human-vs-Human AND titleMode === true
    if (isTitleMatch && winnerIdx !== null && winnerIdx !== 'draw' && config.players?.length >= 2) {
      const winner = config.players[winnerIdx];
      const loser = config.players[1 - winnerIdx];
      saveRivalryResult({
        winnerName: winner?.username || 'Winner',
        winnerId: winner?.id || 'p1',
        loserName: loser?.username || 'Opponent',
        loserId: loser?.id || 'p2',
        gameName: getGame(currentGameId)?.name || 'Battle Arena',
        score: `${completedSeries.wins[0]} - ${completedSeries.wins[1]}`,
      });
    }

    // Persist the series on the server. The payload intentionally carries both
    // the Java field names (winnerId/loserId/rounds/seriesScore) and the Node
    // names (winner/finalScore/games/mode) so either backend can store it.
    const winnerPlayer =
      winnerIdx === 0 || winnerIdx === 1 ? config.players[winnerIdx] : null;
    const loserPlayer = winnerPlayer ? config.players[1 - winnerIdx] : null;
    const rounds = completedSeries.results.map((r, i) => ({
      roundNumber: i + 1,
      gameId: r.game,
      winnerId: typeof r.winner === 'number' ? config.players[r.winner]?.id || null : null,
      draw: r.winner === 'draw' || r.winner === null || r.winner === undefined,
      durationMs: Math.max(0, Number(r.time) || 0),
    }));
    const games = completedSeries.results.map((r) => ({
      game: r.game,
      seed: config.seed || null,
      winner: typeof r.winner === 'number' ? r.winner : null,
      times: [Math.max(0, Number(r.time) || 0), 0],
      scores: [0, 0],
    }));

    try {
      await api.post('/matches', {
        players: config.players.map((p) => ({ id: p.id, userId: p.id, username: p.username })),
        mode: isBotOpponent ? 'bot' : isTitleMatch ? 'title' : 'friendly',
        format: completedSeries.format,
        games,
        rounds,
        finalScore: [...completedSeries.wins],
        winner: winnerPlayer?.id || null,
        winnerId: winnerPlayer?.id || null,
        winnerName: winnerPlayer?.username || null,
        loserId: loserPlayer?.id || null,
        loserName: loserPlayer?.username || null,
        seriesScore: `${completedSeries.wins[0]} - ${completedSeries.wins[1]}`,
        titleMode: isTitleMatch,
      });
    } catch (e) {
      // Offline mode fallback: localStorage already holds history/titles/bests.
      console.warn('[series] could not persist match to server:', e.message);
    }
  };

  // Bot AI loop. Turn-based and race bots play as RoboRival; solo bots run
  // only when the player opts into the auto-play demo. Bots that return
  // `delayMs` (the paced Sudoku ghost) control their own tempo.
  useEffect(() => {
    if (roundPhase !== 'playing' || !engineState || !engineInstance || roundResolvedRef.current) {
      return undefined;
    }

    const game = getGame(currentGameId);
    const isBotMatch = Boolean(config.players?.[1]?.isBot);
    const shouldDrive = isSolo ? autoPlay : isBotMatch;
    if (!shouldDrive || !game.bot?.getMove) return undefined;
    // Minesweeper is a simultaneous race: the bot plays a private board so its
    // reveal/flag actions never mutate the human engine state.
    const raceBot = isBotMatch && game.format === 'race';
    const board = raceBot ? botBoardState : engineState;
    if (!board || board.phase !== 'playing') return undefined;
    if (!raceBot && game.format === 'turn-based' && board.currentPlayer !== 1) return undefined;
    if (!raceBot && board.lockUntilMismatchResolved) return undefined;
    if (countdownRef.current?.expired) return undefined;

    const wait = Math.max(0, (botMemoryRef.current.nextMoveAt || Date.now()) - Date.now());
    const timer = setTimeout(() => {
      if (roundResolvedRef.current || roundPhase !== 'playing') return;
      const currentBoard = raceBot ? botBoardState : engineState;
      if (!currentBoard || currentBoard.phase !== 'playing') return;
      // Memory needs a persistent LRU cache between turns; without it the bot
      // forgets every card it has already seen.
      if (currentGameId === 'memory' && !botMemoryRef.current.memory && game.bot.createBotMemory) {
        botMemoryRef.current.memory = game.bot.createBotMemory(matchBotDifficulty);
      }

      const botMove = game.bot.getMove(currentBoard, matchBotDifficulty, botMemoryRef.current.memory || null);
      if (!botMove) return;

      const defaultDelay = game.format === 'race' ? 700 : 500;
      const delayMs = botMove.delayMs ?? defaultDelay;
      botMemoryRef.current.nextMoveAt = Date.now() + delayMs;
      const { delayMs: _pacing, ...action } = botMove;
      if (!raceBot) {
        handleEngineAction(action);
        return;
      }

      const result = engineInstance.apply(currentBoard, action);
      const nextBoard = (result && result.state) ? result.state : result;
      if (!nextBoard) return;
      setBotBoardState({ ...nextBoard });
      const botStatus = engineInstance.status(nextBoard);
      if (typeof botStatus?.progress === 'number') setBotProgress(botStatus.progress);
      if (botStatus?.phase === 'won' || botStatus?.phase === 'lost' || botStatus?.phase === 'dnf') {
        const won = botStatus.phase === 'won';
        handleRoundFinishRef.current(
          { phase: 'won', winner: won ? 1 : 0, botLost: botStatus.phase === 'lost' },
          engineState
        );
      }
    }, wait);

    return () => clearTimeout(timer);
  }, [
    engineState, botBoardState, roundPhase, currentGameId, isSolo, autoPlay, config.players,
    engineInstance, handleEngineAction, matchBotDifficulty,
  ]);

  // Speed Sudoku: the engine supports a timeout action, but nothing used to
  // dispatch it, so the countdown could hit zero without ending the round.
  useEffect(() => {
    if (roundPhase !== 'playing' || currentGameId !== 'speed-sudoku' || !countdownRef.current) return undefined;
    const id = setInterval(() => {
      if (countdownRef.current?.expired && !roundResolvedRef.current) {
        handleEngineAction({ type: 'timeout' });
      }
    }, 250);
    return () => clearInterval(id);
  }, [roundPhase, currentGameId, handleEngineAction]);

  // Some boards can be terminal at creation (e.g. a Minesweeper opening
  // cascade can clear every safe cell). Resolve those without requiring a move.
  useEffect(() => {
    if (roundPhase !== 'playing' || roundResolvedRef.current || !engineInstance || !engineState) return;
    const currentStatus = engineInstance.status?.(engineState);
    if (!currentStatus) return;
    if (
      currentStatus.phase === 'won' ||
      currentStatus.phase === 'lost' ||
      currentStatus.phase === 'draw' ||
      currentStatus.phase === 'finished' ||
      currentStatus.phase === 'dnf'
    ) {
      handleRoundFinishRef.current(currentStatus, engineState);
    }
  }, [roundPhase, engineState, engineInstance]);

  // Reset action for the bottom keycap and the series-end dialog
  const handleRematchClick = () => {
    resetAndRestartMatch();
  };

  // Speed Sudoku supports both board sizes; switching restarts the whole round.
  const handleSpeedSizeChange = (nextSize) => {
    if (nextSize === speedGridSize || currentGameId !== 'speed-sudoku') return;
    const nextTimeMs = nextSize === 6 ? 120000 : 60000;
    setSpeedGridSize(nextSize);
    setSpeedSudokuTimeMs(nextTimeMs);
    roundResolvedRef.current = false;
    botMemoryRef.current = { nextMoveAt: 0 };
    setSeries(createSeries(config));
    const seed = (config.seed || Date.now()) + Date.now();
    const engine = getGame('speed-sudoku').engine;
    countdownRef.current = createCountdown(nextTimeMs);
    setEngineInstance(engine);
    setEngineState(engine.create(seed, { size: nextSize, timeLimitMs: nextTimeMs }));
    countdownRef.current.start();
    setRoundPhase('playing');
  };

  // Local 2P Minesweeper runs both legs on the same seeded board.
  const handleHandoverReady = () => {
    const game = getGame(currentGameId);
    stopwatchRef.current.reset();
    stopwatchRef.current.start();
    setEngineState(game.engine.create(raceSeedRef.current));
    raceLegRef.current = 1;
    roundResolvedRef.current = false;
    botMemoryRef.current = { nextMoveAt: 0 };
    setHandoverPending(false);
    setRoundPhase('playing');
  };

  // Bot opponents occupy seat 1, so their turn-based board stays locked for us.
  const isBoardDisabled =
    roundPhase !== 'playing' ||
    (isBotOpponent && gameMeta.format === 'turn-based' && engineState?.currentPlayer === 1);

  // Views mapping
  const renderGameView = () => {
    if (!engineState) return null;

    switch (currentGameId) {
      case 'tic-tac-toe':
        return <TicTacToeView state={engineState} onAction={handleEngineAction} disabled={isBoardDisabled} canUndoRedo={!isBotOpponent} />;
      case 'connect-four':
        return <ConnectFourView state={engineState} onAction={handleEngineAction} disabled={isBoardDisabled} />;
      case 'memory':
        return <MemoryView state={engineState} onAction={handleEngineAction} disabled={isBoardDisabled} />;
      case 'minesweeper':
        return <MinesweeperView state={engineState} onAction={handleEngineAction} disabled={isBoardDisabled} />;
      case 'sudoku':
        return <SudokuView state={engineState} onAction={handleEngineAction} disabled={isBoardDisabled} />;
      case 'speed-sudoku':
        return <SpeedSudokuView state={engineState} onAction={handleEngineAction} disabled={isBoardDisabled} />;
      case '2048':
        return <Game2048View state={engineState} onAction={handleEngineAction} disabled={isBoardDisabled} />;
      default:
        return <div>Select a game to begin</div>;
    }
  };

  const winnerIdx = seriesWinner(series);
  const winnerPlayer = winnerIdx !== null && winnerIdx !== 'draw' ? config.players[winnerIdx] : null;
  const soloFailed =
    isSolo && (engineState?.phase === 'lost' || engineState?.phase === 'dnf');
  const tableCopy = TABLE_COPY[currentGameId] || TABLE_COPY['tic-tac-toe'];
  const isDrawReplay = series.results[series.results.length - 1]?.type === 'draw-replay';

  const headline = (() => {
    if (roundPhase === 'series-end') return isSolo ? (soloFailed ? 'Puzzle Failed' : 'Puzzle Completed') : 'Match Complete';
    if (roundPhase === 'round-end') return 'Round Complete';
    if (roundPhase === 'countdown') return 'Get Ready';
    if (currentGameId === 'speed-sudoku') return 'Beat The Clock';
    if (isSolo) return 'Clear The Table';
    if (gameMeta.format === 'race') return 'Race In Progress';
    return `Player ${(engineState?.currentPlayer ?? 0) + 1} · Your Move`;
  })();
  const headlineClass = !isSolo ? 'text-lcd' : 'text-chalk';
  const rematchLabel = 'Reset Game';

  return (
    <div className="space-y-5 view-enter max-w-[1180px]">
      {/* 3-2-1 Countdown Overlay */}
      {roundPhase === 'countdown' && (
        <Countdown321 onComplete={() => startRound(currentGameId)} />
      )}

      {handoverPending && (
        <HandoverScreen
          nextPlayerName={config.players[1]?.username || 'Player 2'}
          onReady={handleHandoverReady}
        />
      )}

      {/* Series Victory CRUSHED! Overlay with auto-dismiss and close button */}
      {winnerOverlay === 'crushed' && (
        <CrushedStamp
          winnerName={config.players[winnerIdx]?.username || 'Player 1'}
          loserName={config.players[1 - winnerIdx]?.username || 'Opponent'}
          onDismiss={() => setWinnerOverlay(null)}
        />
      )}

      {/* Defeat Flash Overlay */}
      {winnerOverlay === 'loser' && (
        <LoserFlash onComplete={() => setWinnerOverlay(null)} />
      )}

      {/* Top Breadcrumb Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-sm font-bold">
          <button onClick={() => navigate('/lobby')} className="keycap-mini px-3.5 py-2 text-xs uppercase flex items-center gap-2">
            <Icon name="arrowLeft" size={14} /> <span>All Games</span>
          </button>
          <span className="text-[#3A454D] font-black">//</span>
          <span className="font-display text-lg sm:text-xl font-bold text-chalk uppercase truncate max-w-[150px] sm:max-w-none">{gameMeta.name}</span>
          <span className="hidden sm:inline-block px-2.5 py-0.5 rounded bg-lcd-tint border border-lcd/40 font-pixel text-[10px] font-bold text-lcd uppercase">
            {gameMeta.format} · {isSolo ? 'Solo' : isBotOpponent ? 'Vs Computer' : '2 Player Local'}
          </span>
        </div>

        {/* Mode Selector Pills */}
        <div className="flex flex-wrap items-center gap-1.5 bg-well p-1.5 rounded-xl border border-hairline">
          {currentGameId === 'speed-sudoku' && [4, 6].map((n) => (
            <button
              key={n}
              onClick={() => handleSpeedSizeChange(n)}
              className={`mode-pill ${speedGridSize === n ? 'active' : ''}`}
            >
              {n}×{n}
            </button>
          ))}
          {isSolo && (
            <button
              onClick={() => setAutoPlay((v) => !v)}
              className={`mode-pill ${autoPlay ? 'active' : ''}`}
            >
              {autoPlay ? 'Auto-play ON' : 'Run Bot Demo'}
            </button>
          )}
          <span className="px-3 py-1.5 font-pixel text-[10px] font-bold uppercase text-muted">
            {config.titleMode && !isBotOpponent && !isSolo ? '7-Day Title' : `${config.format} Round${config.format > 1 ? 's' : ''}`}
          </span>
        </div>
      </div>

      {/* Two-Column Asymmetric Tabletop Stage */}
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* Main Tabletop Stage */}
        <div className="flex-1 w-full slate-slab p-4 sm:p-8 flex flex-col items-center relative">
          <SeriesScore
            series={series}
            p1Name={config.players[0]?.username}
            p2Name={config.players[1]?.username}
            isSolo={isSolo}
          />

          <h2 className={`font-display text-xl sm:text-3xl font-bold uppercase ${headlineClass} my-4 sm:my-5 text-center`}>
            {headline}
          </h2>

          <div className="flex items-center gap-3 flex-wrap justify-center mb-4">
            <Timer
              stopwatch={stopwatchRef.current}
              countdown={countdownRef.current}
              isRunning={roundPhase === 'playing'}
            />
            {!isSolo && !isBotOpponent && gameMeta.format === 'turn-based' && (
              <span className="font-pixel text-[10px] font-bold uppercase text-lcd">
                Player {(engineState?.currentPlayer ?? 0) + 1} to move
              </span>
            )}
            {isBotOpponent && botBoardState && (
              <span className="font-pixel text-[10px] font-bold uppercase text-lcd">
                RoboRival: {botProgress}%
              </span>
            )}
          </div>

          {/* Recessed Matte-Black Tabletop Board Well */}
          <div className="w-full flex flex-col items-center justify-center mb-6">
            {renderGameView()}
          </div>

          {/* Bottom Tactile Keycap Action Bar */}
          <div className="w-full max-w-[440px] grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-3.5">
            <button onClick={handleRematchClick} className="keycap-green py-3.5 px-5 flex items-center justify-center gap-2.5 text-sm uppercase tracking-wide">
              <Icon name="undo" size={16} className="text-ink" />
              <span>{rematchLabel}</span>
            </button>
            <button
              onClick={() => document.getElementById('rules-pocket')?.scrollIntoView({ behavior: 'smooth' })}
              className="keycap-dark py-3.5 px-5 flex items-center justify-center gap-2 text-sm uppercase tracking-wide"
            >
              <span>Game Rules</span>
            </button>
          </div>

          {/* Round End Modal (Only between rounds in multi-round series) */}
          {roundPhase === 'round-end' && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-5 rounded-[14px] bg-well/95 backdrop-blur-md p-4 sm:p-6 text-center">
              <div>
                <span className="font-pixel text-[10px] font-bold uppercase tracking-wider text-lcd">
                  {isDrawReplay ? 'Draw — Replay This Round' : `Round ${series.round} Complete`}
                </span>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-chalk uppercase mt-2">
                  {isDrawReplay ? 'No Winner — Run It Again' : `Series Score: ${series.wins[0]} – ${series.wins[1]}`}
                </h3>
              </div>
              <div className="flex gap-3 flex-wrap justify-center">
                <button
                  onClick={() => {
                    const next = nextGame(series);
                    if (next) {
                      setCurrentGameId(next);
                      setRoundPhase('countdown');
                    }
                  }}
                  className="keycap-green inline-flex items-center gap-1.5 px-4 sm:px-6 py-2.5 sm:py-3 text-sm uppercase"
                >
                  {isDrawReplay ? 'Replay Round' : 'Next Round'} <Icon name="arrowRight" size={14} />
                </button>
                <button onClick={() => navigate('/lobby')} className="keycap-dark px-4 sm:px-6 py-2.5 sm:py-3 text-sm uppercase">
                  Return to Lobby
                </button>
              </div>
            </div>
          )}

          {/* Match Finished / Series End Dialog */}
          {roundPhase === 'series-end' && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-5 rounded-[14px] bg-well/95 backdrop-blur-md p-4 sm:p-6 text-center">
              <div>
                <span className="badge badge-gold mb-3">
                  {!isBotOpponent && !isSolo && config.titleMode
                    ? '7-Day Title Match Completed'
                    : isBotOpponent
                      ? 'Bot Practice Completed'
                      : isSolo
                        ? soloFailed ? 'Solo Puzzle Not Completed' : 'Solo Puzzle Completed'
                        : 'Friendly Match Completed'}
                </span>
                <h2 className="font-display text-2xl sm:text-4xl font-bold text-chalk uppercase">
                  {isSolo
                    ? soloFailed ? 'Puzzle Failed' : 'Puzzle Completed'
                    : winnerPlayer ? `${winnerPlayer.username} Victorious` : 'Battle Ended in a Draw'}
                </h2>
                {!isSolo && (
                  <div className="font-mono-tab text-xl font-extrabold text-lcd mt-2">
                    Final Score: {series.wins[0]} – {series.wins[1]}
                  </div>
                )}
              </div>
              <div className="flex gap-3 flex-wrap justify-center">
                <button onClick={handleRematchClick} className="keycap-green inline-flex items-center gap-1.5 px-5 sm:px-7 py-2.5 sm:py-3 text-sm uppercase">
                  <Icon name="swords" size={14} /> Rematch
                </button>
                <button onClick={() => navigate('/lobby')} className="keycap-dark px-5 sm:px-7 py-2.5 sm:py-3 text-sm uppercase">Return to Lobby</button>
              </div>
              {!isBotOpponent && !isSolo && config.titleMode && (
                <button onClick={() => navigate('/profile')} className="keycap-mini inline-flex items-center gap-1.5 px-4 py-2 text-xs uppercase">
                  View Reclaimed Titles in Profile <Icon name="arrowRight" size={13} />
                </button>
              )}
            </div>
          )}
        </div>

        {/* Right Contextual Pocket Card — Illustrated Rulebook */}
        <aside id="rules-pocket" className="w-full lg:w-[320px] shrink-0 space-y-5">
          <div className="slate-slab p-4 sm:p-6">
            <h3 className="font-display text-xl sm:text-2xl font-bold text-chalk uppercase mb-4 border-b border-hairline pb-2">Game Rules</h3>
            <div className="divide-y divide-hairline">
              {tableCopy.rules.map((rule) => (
                <div key={rule.heading} className="py-4 first:pt-1 last:pb-1">
                  <div className="flex items-start gap-3">
                    <span className="font-mono-tab text-[11px] font-extrabold text-lcd bg-lcd-tint border border-lcd/40 rounded px-1.5 py-0.5 inline-block whitespace-nowrap">
                      {rule.stamp}
                    </span>
                  </div>
                  <h4 className="font-pixel text-[11px] font-bold tracking-wider text-lcd uppercase mt-2">{rule.heading}</h4>
                  <p className="text-xs text-muted leading-relaxed mt-1">{rule.copy}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="slate-slab p-5">
            <div className="font-pixel text-[10px] font-bold uppercase tracking-wider text-muted mb-3">Keyboard Controls</div>
            <div className="space-y-2">
              {tableCopy.shortcuts.map((s) => (
                <div key={s.key} className="flex items-center justify-between text-xs bg-well px-3 py-2 rounded-lg border border-hairline">
                  <span className="text-chalk font-medium">{s.desc}</span>
                  <kbd className="font-mono-tab bg-lcd-tint text-lcd border border-lcd/40 text-[11px] font-bold px-2 py-0.5 rounded">{s.key}</kbd>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>

      {/* Live Academic DSA Inspector */}
      <DSAInspector
        engine={engineInstance}
        state={engineState}
        gameTitle={gameMeta.name}
        gameId={currentGameId}
      />
    </div>
  );
}
