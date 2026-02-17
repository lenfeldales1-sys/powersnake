import { GRID_SIZE, CANVAS_WIDTH, CANVAS_HEIGHT } from './constants.js';

export class Snake {
    constructor() {
        this.reset();
    }

    reset() {
        this.body = [
            { x: 5, y: 5 },
            { x: 4, y: 5 },
            { x: 3, y: 5 }
        ];
        this.direction = { x: 1, y: 0 }; // Moving right
        this.growCount = 0;
        this.isGhost = false;
        this.ghostTimer = 0;
        this.speedMultiplier = 1;
        this.speedTimer = 0;
    }

    update(nextDirection) {
        // Prevent 180 turn is handled by InputHandler mostly, but good to check here too if needed.
        // But since InputHandler gives us the next valid direction based on current, we just take it.
        
        if (nextDirection) {
            // Check again to be safe against 180 turns if InputHandler logic is loose
            if (nextDirection.x !== -this.direction.x || nextDirection.y !== -this.direction.y) {
                 this.direction = nextDirection;
            }
        }

        const head = { ...this.body[0] };
        head.x += this.direction.x;
        head.y += this.direction.y;

        // Wall wrapping or death? Plan said "collision with walls ends game".
        // But let's implementing wrapping as an option or death.
        // For now, simple boundary check (death) will be handled by game loop checking `checkCollision`.
        // However, let's keep the coordinate update simple here.

        this.body.unshift(head);

        if (this.growCount > 0) {
            this.growCount--;
        } else {
            this.body.pop();
        }
        
        // Handle powerup timers
        if (this.ghostTimer > 0) this.ghostTimer--;
        else this.isGhost = false;
        
        if (this.speedTimer > 0) this.speedTimer--;
        else this.speedMultiplier = 1;
    }

    grow(amount = 1) {
        this.growCount += amount;
    }

    shrink(amount = 1) {
        // Remove from tail, but keep at least 3 segments
        for (let i = 0; i < amount; i++) {
            if (this.body.length > 3) {
                this.body.pop();
            }
        }
    }

    checkCollision(width, height) { // width/height in grid units
        const head = this.body[0];

        // Wall collision
        if (!this.isGhost) {
            if (head.x < 0 || head.x >= width || head.y < 0 || head.y >= height) {
                return true;
            }
        } else {
            // Wrap around if ghost
            if (head.x < 0) head.x = width - 1;
            if (head.x >= width) head.x = 0;
            if (head.y < 0) head.y = height - 1;
            if (head.y >= height) head.y = 0;
            this.body[0] = head; // Update head position for wrapping
        }

        // Self collision
        for (let i = 1; i < this.body.length; i++) {
            if (head.x === this.body[i].x && head.y === this.body[i].y) {
                 if (!this.isGhost) return true;
            }
        }

        return false;
    }
    
    checkWallCollision(walls) { // walls is array of {x, y}
         if (this.isGhost) return false;
         
         const head = this.body[0];
         return walls.some(w => w.x === head.x && w.y === head.y);
    }

    draw(ctx) {
        ctx.fillStyle = this.isGhost ? 'rgba(0, 255, 255, 0.5)' : '#00ff00';
        
        this.body.forEach((segment, index) => {
            if (index === 0) {
                 // Head
                 ctx.fillStyle = this.isGhost ? 'rgba(200, 255, 255, 0.8)' : '#00ff00';
            } else {
                 // Body
                 ctx.fillStyle = this.isGhost ? 'rgba(0, 200, 200, 0.3)' : '#00cc00';
            }
            
            ctx.fillRect(
                segment.x * GRID_SIZE, 
                segment.y * GRID_SIZE, 
                GRID_SIZE - 2, 
                GRID_SIZE - 2
            );
        });
    }
}
