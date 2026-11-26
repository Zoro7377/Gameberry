// Gameberry — unified icon system.
// Icons from Lucide (github.com/lucide-icons/lucide, ISC licensed).
import React from 'react';
import {
  Trophy, Skull, Crown, Bot, Users, Globe, Swords, Shield, ShieldCheck,
  GraduationCap, Flag, Pickaxe, Clock, AlarmClock, Gamepad2, AlertTriangle,
  Hash, Bomb, Zap, Puzzle, Layers, XCircle, X, Circle, CircleDot, Check,
  ArrowLeft, ArrowRight, ChevronRight, ChevronLeft, ChevronUp, ChevronDown,
  CalendarDays, Hourglass, User, BarChart3, Brain, Lightbulb, Package, Cog,
  Timer, Database, Blocks, KeyRound, Bell, Flame, Gem, Rocket, Star, Target,
  Pizza, Guitar, Dices, Sparkles, Anchor, WandSparkles, Orbit, PawPrint, Bird,
  Diamond,
  CloudSun, PartyPopper, Grid3X3, Grid2X2, Play, RotateCcw, BookOpen, Info,
  Medal, ScrollText, Cpu, Boxes, Component, Waves, Aperture, Sun, Moon, Leaf,
  Music, Volume2, VolumeX, CircleHelp, BadgeCheck, Award, History, ListOrdered,
  Copy, LogOut, Pencil, CheckCircle2,
} from 'lucide-react';

export const ICONS = {
  trophy: Trophy,
  skull: Skull,
  crown: Crown,
  bot: Bot,
  users: Users,
  globe: Globe,
  swords: Swords,
  shield: Shield,
  shieldCheck: ShieldCheck,
  graduation: GraduationCap,
  flag: Flag,
  pickaxe: Pickaxe,
  clock: Clock,
  alarm: AlarmClock,
  gamepad: Gamepad2,
  alert: AlertTriangle,
  hash: Hash,
  bomb: Bomb,
  zap: Zap,
  puzzle: Puzzle,
  layers: Layers,
  xCircle: XCircle,
  x: X,
  circle: Circle,
  circleDot: CircleDot,
  check: Check,
  arrowLeft: ArrowLeft,
  arrowRight: ArrowRight,
  chevronRight: ChevronRight,
  chevronLeft: ChevronLeft,
  chevronUp: ChevronUp,
  chevronDown: ChevronDown,
  calendar: CalendarDays,
  hourglass: Hourglass,
  user: User,
  chart: BarChart3,
  brain: Brain,
  bulb: Lightbulb,
  package: Package,
  cog: Cog,
  timer: Timer,
  database: Database,
  blocks: Blocks,
  key: KeyRound,
  bell: Bell,
  flame: Flame,
  gem: Gem,
  rocket: Rocket,
  star: Star,
  target: Target,
  pizza: Pizza,
  guitar: Guitar,
  dice: Dices,
  diamond: Diamond,
  sparkles: Sparkles,
  anchor: Anchor,
  wand: WandSparkles,
  orbit: Orbit,
  paw: PawPrint,
  bird: Bird,
  rainbow: CloudSun,
  party: PartyPopper,
  grid: Grid3X3,
  grid2: Grid2X2,
  play: Play,
  undo: RotateCcw,
  book: BookOpen,
  info: Info,
  medal: Medal,
  scroll: ScrollText,
  cpu: Cpu,
  boxes: Boxes,
  component: Component,
  waves: Waves,
  aperture: Aperture,
  sun: Sun,
  moon: Moon,
  leaf: Leaf,
  music: Music,
  volume: Volume2,
  mute: VolumeX,
  help: CircleHelp,
  badgeCheck: BadgeCheck,
  award: Award,
  history: History,
  list: ListOrdered,
  copy: Copy,
  logout: LogOut,
  pencil: Pencil,
  checkCircle: CheckCircle2,
};

export function Icon({ name, size = 16, className = '', strokeWidth = 2.2, ...rest }) {
  const Component = ICONS[name] || CircleDot;
  return (
    <Component
      size={size}
      strokeWidth={strokeWidth}
      className={className}
      aria-hidden="true"
      focusable="false"
      {...rest}
    />
  );
}

export function hasIcon(name) {
  return Object.prototype.hasOwnProperty.call(ICONS, name);
}

const ICON_LABELS = {
  xCircle: 'Strike',
  circleDot: 'Disc',
  grid: 'Grid',
  grid2: 'Number Grid',
  layers: 'Card Deck',
  bomb: 'Mine',
  hash: 'Number Tile',
  timer: 'Timer',
  puzzle: 'Puzzle',
  play: 'Play',
  flag: 'Flag',
};

export function iconLabel(name) {
  return ICON_LABELS[name] || String(name || 'icon')
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .replace(/^./, (c) => c.toUpperCase());
}

// Game shelf / lobby cartridge marks, keyed by game id.
export const GAME_ICON = {
  'tic-tac-toe': 'grid',
  'connect-four': 'circleDot',
  memory: 'layers',
  minesweeper: 'bomb',
  '2048': 'hash',
  sudoku: 'grid2',
  'speed-sudoku': 'timer',
};

// Personal-best ledger marks, keyed by game id.
export const BEST_ICON = {
  '2048': 'hash',
  minesweeper: 'bomb',
  'speed-sudoku': 'timer',
  sudoku: 'puzzle',
  memory: 'layers',
  'tic-tac-toe': 'xCircle',
  'connect-four': 'circleDot',
};

// 24 distinct face marks for the memory deck (4×4 uses 8 pairs, 6×6 uses 18).
export const MEMORY_FACE_ICONS = [
  'zap', 'flame', 'gem', 'rocket', 'star', 'bot', 'target', 'crown',
  'pizza', 'guitar', 'dice', 'sparkles', 'anchor', 'wand', 'orbit', 'party',
  'paw', 'bird', 'rainbow', 'bomb', 'key', 'bell', 'trophy', 'shield',
];
