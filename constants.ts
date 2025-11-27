

export const WINNING_POSITION = 150;
export const CIRCLE_CELLS = [40, 35, 30, 25, 15, 5]; // Total: 150

export const NUM_SNAKES = 8;
export const NUM_LADDERS = 8;

export const BOARD_DIMENSION = 1000;
export const CENTER = BOARD_DIMENSION / 2;
export const RADII = [
    BOARD_DIMENSION * 0.46,
    BOARD_DIMENSION * 0.39,
    BOARD_DIMENSION * 0.32,
    BOARD_DIMENSION * 0.25,
    BOARD_DIMENSION * 0.18,
    BOARD_DIMENSION * 0.11,
];
export const CELL_RADIUS = BOARD_DIMENSION * 0.022;

export const PLAYER_TOKEN_SIZES = ['5.6%', '5.2%', '4.8%', '4.4%', '4.0%', '3.6%']; // [outermost, ..., innermost]
export const PLAYER_TOKEN_SIZES_SVG_RADIUS = [28, 26, 24, 22, 20, 18];

// Bright colors for ladders
export const LADDER_COLORS = [
    "fill-cyan-400/80",
    "fill-lime-400/80",
    "fill-teal-400/80",
    "fill-sky-400/80",
    "fill-emerald-400/80",
    "fill-green-400/80",
    "fill-blue-400/80",
    "fill-fuchsia-400/80",
];

// Dark colors for snakes
export const SNAKE_COLORS = [
    "fill-rose-800/90",
    "fill-indigo-800/90",
    "fill-red-800/90",
    "fill-purple-800/90",
    "fill-pink-800/90",
    "fill-violet-800/90",
    "fill-slate-800/90",
    "fill-orange-800/90",
];
