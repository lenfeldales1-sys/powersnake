import { GRID_SIZE, CANVAS_WIDTH, CANVAS_HEIGHT, COLORS } from './constants.js';

export class LevelManager {
    constructor() {
        this.currentLevelIndex = 0;
        this.levels = [
            {
                id: 1,
                speed: 100,
                targetScore: 50,
                walls: [] // Empty
            },
            {
                id: 2,
                speed: 90,
                targetScore: 100,
                walls: this.createWalls('box')
            },
            {
                id: 3,
                speed: 80,
                targetScore: 150,
                walls: this.createWalls('lines')
            },
            {
                id: 4,
                speed: 70,
                targetScore: 200,
                walls: this.createWalls('maze')
            },
            {
                id: 5,
                speed: 60,
                targetScore: 9999, // Infinite
                walls: this.createWalls('random')
            }
        ];
    }

    getCurrentLevel() {
        return this.levels[this.currentLevelIndex];
    }

    advance() {
        if (this.currentLevelIndex < this.levels.length - 1) {
            this.currentLevelIndex++;
            return true;
        }
        return false;
    }

    reset() {
        this.currentLevelIndex = 0;
    }

    createWalls(type) {
        const walls = [];
        const w = CANVAS_WIDTH / GRID_SIZE;
        const h = CANVAS_HEIGHT / GRID_SIZE;
        const midX = Math.floor(w / 2);
        const midY = Math.floor(h / 2);

        if (type === 'box') {
            // A box in the middle
            for (let x = midX - 5; x <= midX + 5; x++) {
                walls.push({ x, y: midY - 5 });
                walls.push({ x, y: midY + 5 });
            }
            for (let y = midY - 5; y <= midY + 5; y++) {
                walls.push({ x: midX - 5, y });
                walls.push({ x: midX + 5, y });
            }
        } else if (type === 'lines') {
            // Horizontal lines
            for (let x = 5; x < w - 5; x++) {
                walls.push({ x, y: midY - 4 });
                walls.push({ x, y: midY + 4 });
            }
        } else if (type === 'maze') {
            // Plus shape
            for (let x = 5; x < w - 5; x++) walls.push({ x, y: midY });
            for (let y = 5; y < h - 5; y++) walls.push({ x: midX, y });
        } else if (type === 'random') {
            // Random obstacles
            for (let i = 0; i < 50; i++) {
                const x = Math.floor(Math.random() * (w - 2)) + 1;
                const y = Math.floor(Math.random() * (h - 2)) + 1;
                // Avoid center start area
                if (Math.abs(x - midX) > 5 || Math.abs(y - midY) > 5) {
                    walls.push({ x, y });
                }
            }
        }

        return walls;
    }

    draw(ctx) {
        const level = this.getCurrentLevel();
        ctx.fillStyle = COLORS.WALL;
        level.walls.forEach(wall => {
            ctx.fillRect(
                wall.x * GRID_SIZE, 
                wall.y * GRID_SIZE, 
                GRID_SIZE, 
                GRID_SIZE
            );
        });
    }
}
