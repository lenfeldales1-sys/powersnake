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

        // Power-ups
        this.isGhost = false;

        this.speedMultiplier = 1;
        this.speedTimer = 0;

        this.magnetTimer = 0;
        this.doubleScoreTimer = 0;
        this.invincibleTimer = 0;
    }

    update(nextDirection) {
        if (nextDirection) {
            if (nextDirection.x !== -this.direction.x || nextDirection.y !== -this.direction.y) {
                 this.direction = nextDirection;
            }
        }

        const head = { ...this.body[0] };
        head.x += this.direction.x;
        head.y += this.direction.y;

        this.body.unshift(head);

        if (this.growCount > 0) {
            this.growCount--;
        } else {
            this.body.pop();
        }
        
        // Handle powerup timers
        if (this.speedTimer > 0) this.speedTimer--;
        else this.speedMultiplier = 1;

        if (this.magnetTimer > 0) this.magnetTimer--;
        if (this.doubleScoreTimer > 0) this.doubleScoreTimer--;

        if (this.invincibleTimer > 0) {
            this.invincibleTimer--;
            this.isGhost = true; // Invincibility implies ghost for walls/self
        } else {
            this.isGhost = false;
        }
    }

    grow(amount = 1) {
        this.growCount += amount;
    }

    shrink(amount = 1) {
        for (let i = 0; i < amount; i++) {
            if (this.body.length > 3) {
                this.body.pop();
            }
        }
    }

    checkCollision(width, height) {
        const head = this.body[0];

        // Wall collision
        if (!this.isGhost) {
            if (head.x < 0 || head.x >= width || head.y < 0 || head.y >= height) {
                return true;
            }
        } else {
            // Wrap around if ghost/invincible
            if (head.x < 0) head.x = width - 1;
            if (head.x >= width) head.x = 0;
            if (head.y < 0) head.y = height - 1;
            if (head.y >= height) head.y = 0;
            this.body[0] = head;
        }

        // Self collision
        for (let i = 1; i < this.body.length; i++) {
            if (head.x === this.body[i].x && head.y === this.body[i].y) {
                 if (!this.isGhost) return true;
            }
        }

        return false;
    }
    
    checkWallCollision(walls) {
         if (this.isGhost) return false;
         
         const head = this.body[0];
         return walls.some(w => w.x === head.x && w.y === head.y);
    }

    draw(ctx) {
        let headColor = '#00ff00';
        let bodyColor = '#00cc00';

        if (this.invincibleTimer > 0) {
            // Flash gold/white
            headColor = Math.floor(Date.now() / 100) % 2 === 0 ? '#ffd700' : '#ffffff';
            bodyColor = '#ffffaa';
        } else if (this.isGhost) {
            headColor = 'rgba(200, 255, 255, 0.8)';
            bodyColor = 'rgba(0, 200, 200, 0.3)';
        } else if (this.doubleScoreTimer > 0) {
            headColor = '#ff00ff'; // Purple for double score
            bodyColor = '#cc00cc';
        }

        // Draw magnet effect
        if (this.magnetTimer > 0) {
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
            ctx.lineWidth = 1;
            const range = 3 * GRID_SIZE; // 3 blocks radius
            const cx = this.body[0].x * GRID_SIZE + GRID_SIZE/2;
            const cy = this.body[0].y * GRID_SIZE + GRID_SIZE/2;

            ctx.beginPath();
            ctx.rect(cx - range, cy - range, range * 2, range * 2);
            ctx.stroke();
        }

        this.body.forEach((segment, index) => {
            ctx.fillStyle = index === 0 ? headColor : bodyColor;
            
            ctx.fillRect(
                segment.x * GRID_SIZE, 
                segment.y * GRID_SIZE, 
                GRID_SIZE - 2, 
                GRID_SIZE - 2
            );
        });
    }
}
