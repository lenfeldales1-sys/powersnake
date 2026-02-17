import { GRID_SIZE, CANVAS_WIDTH, CANVAS_HEIGHT, COLORS, FRUIT_TYPES, SPECIAL_TYPES } from './constants.js';

export class FoodManager {
    constructor() {
        this.items = [];
        this.maxItems = 5;
        this.spawnTimer = 0;
    }

    spawn(snakeBody, walls) {
        // Always ensure at least one fruit exists
        const hasFruit = this.items.some(i => FRUIT_TYPES.includes(i.type));
        
        if (!hasFruit) {
            this.addItem(this.getRandomFruit(), snakeBody, walls);
        }

        // Randomly spawn other items
        // Increased chance to 10%
        if (this.items.length < this.maxItems && Math.random() < 0.1) {
            const rand = Math.random();
            let type;

            // 70% chance for another fruit
            if (rand < 0.7) {
                type = this.getRandomFruit();
            } else {
                // 30% chance for special
                const specialValues = Object.values(SPECIAL_TYPES);
                type = specialValues[Math.floor(Math.random() * specialValues.length)];
            }
            
            this.addItem(type, snakeBody, walls);
        }
    }

    getRandomFruit() {
        return FRUIT_TYPES[Math.floor(Math.random() * FRUIT_TYPES.length)];
    }

    addItem(type, snakeBody, walls) {
        let position;
        let valid = false;
        const w = CANVAS_WIDTH / GRID_SIZE;
        const h = CANVAS_HEIGHT / GRID_SIZE;

        // Try to find a valid position
        for (let i = 0; i < 50; i++) {
            const x = Math.floor(Math.random() * w);
            const y = Math.floor(Math.random() * h);
            
            // Check collision with snake
            const onSnake = snakeBody.some(s => s.x === x && s.y === y);
            
            // Check collision with walls
            const onWall = walls.some(w => w.x === x && w.y === y);
            
            // Check collision with other items
            const onFood = this.items.some(f => f.x === x && f.y === y);

            if (!onSnake && !onWall && !onFood) {
                position = { x, y };
                valid = true;
                break;
            }
        }

        if (valid) {
            this.items.push({
                x: position.x,
                y: position.y,
                type: type,
                spawnTime: Date.now()
            });
        }
    }

    checkCollision(head, radius = 0) {
        const index = this.items.findIndex(i => {
             const dx = Math.abs(i.x - head.x);
             const dy = Math.abs(i.y - head.y);
             // Chebyshev distance for square radius
             const dist = Math.max(dx, dy);
             return dist <= radius;
        });

        if (index !== -1) {
            const item = this.items[index];
            this.items.splice(index, 1);
            return item;
        }
        return null;
    }

    draw(ctx) {
        this.items.forEach(item => {
            const x = item.x * GRID_SIZE;
            const y = item.y * GRID_SIZE;
            const size = GRID_SIZE;

            ctx.font = `${size}px Arial`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            // type is the Emoji itself
            ctx.fillText(item.type, x + size/2, y + size/2 + 2); // +2 for vertical centering adjustment
        });
    }
    
    reset() {
        this.items = [];
    }
}
