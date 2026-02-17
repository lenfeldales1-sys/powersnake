export const GRID_SIZE = 20;
export const CANVAS_WIDTH = 800;
export const CANVAS_HEIGHT = 600;

export const DIRECTIONS = {
    UP: { x: 0, y: -1 },
    DOWN: { x: 0, y: 1 },
    LEFT: { x: -1, y: 0 },
    RIGHT: { x: 1, y: 0 }
};

export const COLORS = {
    SNAKE_HEAD: '#00ff00',
    SNAKE_BODY: '#00cc00',
    FOOD_APPLE: '#ff0000',
    WALL: '#555',
    BACKGROUND: '#000'
};

export const FRUIT_TYPES = ['🍎', '🍌', '🍇', '🍊', '🍓', '🍒', '🍑', '🍍'];

export const SPECIAL_TYPES = {
    MAGNET: '🧲',
    DOUBLE: '💎',
    INVINCIBLE: '⭐',
    SLOW: '❄️'
};
