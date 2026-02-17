export class InputHandler {
    constructor() {
        this.lastDirection = { x: 0, y: 0 };
        this.nextDirection = { x: 0, y: 0 };
        this.inputQueue = [];

        window.addEventListener('keydown', (e) => this.handleKey(e));
    }

    handleKey(e) {
        let newDir = null;

        switch (e.key) {
            case 'ArrowUp':
            case 'w':
            case 'W':
                newDir = { x: 0, y: -1 };
                break;
            case 'ArrowDown':
            case 's':
            case 'S':
                newDir = { x: 0, y: 1 };
                break;
            case 'ArrowLeft':
            case 'a':
            case 'A':
                newDir = { x: -1, y: 0 };
                break;
            case 'ArrowRight':
            case 'd':
            case 'D':
                newDir = { x: 1, y: 0 };
                break;
        }

        if (newDir) {
            this.inputQueue.push(newDir);
        }
    }

    // Call this once per frame/tick to get the next valid direction
    getDirection(currentDir) {
        // Process queue to find first valid turn
        // A valid turn is not 180 degrees
        
        while (this.inputQueue.length > 0) {
            const desired = this.inputQueue.shift();
            
            // Prevent 180 turns
            if (desired.x !== -currentDir.x || desired.y !== -currentDir.y) {
                 return desired;
            }
        }
        
        return currentDir;
    }
    
    reset() {
        this.inputQueue = [];
    }
}
