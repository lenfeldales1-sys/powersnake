import { GRID_SIZE, CANVAS_WIDTH, CANVAS_HEIGHT, COLORS } from './constants.js';

export class FoodManager {
    constructor() {
        this.items = [];
        this.maxItems = 3;
        this.spawnTimer = 0;
    }

    // Types: 'apple', 'speed_slow', 'ghost', 'cut'
    spawn(snakeBody, walls) {
        // Always ensure at least one apple exists
        const hasApple = this.items.some(i => i.type === 'apple');
        
        if (!hasApple) {
            this.addItem('apple', snakeBody, walls);
        }

        // Randomly spawn other items
        if (this.items.length < this.maxItems && Math.random() < 0.01) {
            const rand = Math.random();
            let type = 'apple';
            if (rand < 0.6) type = 'apple';
            else if (rand < 0.75) type = 'speed_slow';
            else if (rand < 0.9) type = 'ghost';
            else type = 'cut';
            
            this.addItem(type, snakeBody, walls);
        }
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

    checkCollision(head) {
        const index = this.items.findIndex(i => i.x === head.x && i.y === head.y);
        if (index !== -1) {
            const item = this.items[index];
            this.items.splice(index, 1);
            return item;
        }
        return null;
    }

    draw(ctx) {
        this.items.forEach(item => {
            let color = COLORS.FOOD_APPLE;
            if (item.type === 'speed_slow') color = '#00ffff'; // Cyan
            if (item.type === 'ghost') color = '#ffffff'; // White
            if (item.type === 'cut') color = '#ff00ff'; // Magenta

            ctx.fillStyle = color;
            
            // Draw different shapes based on type
            const x = item.x * GRID_SIZE;
            const y = item.y * GRID_SIZE;
            const size = GRID_SIZE;

            if (item.type === 'apple') {
                // Circle
                ctx.beginPath();
                ctx.arc(x + size/2, y + size/2, size/2 - 2, 0, Math.PI * 2);
                ctx.fill();
            } else {
                // Square for powerups
                ctx.fillRect(x + 2, y + 2, size - 4, size - 4);
                
                // Add a letter/symbol
                ctx.fillStyle = '#000';
                ctx.font = '12px Arial';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                let symbol = '';
                if (item.type === 'speed_slow') symbol = 'S';
                if (item.type === 'ghost') symbol = 'G';
                if (item.type === 'cut') symbol = 'X';
                ctx.fillText(symbol, x + size/2, y + size/2);
            }
        });
    }
    
    reset() {
        this.items = [];
    }
}
