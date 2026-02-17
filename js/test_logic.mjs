import { Snake } from './snake.js';
import { LevelManager } from './level.js';
import { FoodManager } from './food.js';
import { GRID_SIZE, CANVAS_WIDTH, CANVAS_HEIGHT } from './constants.js';

function assert(condition, message) {
    if (!condition) {
        console.error(`❌ FAILED: ${message}`);
        process.exit(1);
    } else {
        console.log(`✅ PASSED: ${message}`);
    }
}

console.log("Starting Tests...");

// Test Snake
const snake = new Snake();
assert(snake.body.length === 3, "Initial snake length should be 3");
assert(snake.direction.x === 1 && snake.direction.y === 0, "Initial direction should be right");

// Test Movement
const initialHeadX = snake.body[0].x;
snake.update();
assert(snake.body[0].x === initialHeadX + 1, "Snake should move right");

// Test Growth
snake.grow();
assert(snake.growCount === 1, "Grow count should increase");
snake.update();
assert(snake.body.length === 4, "Snake length should increase after update");

// Test Shrink
snake.shrink(1);
// Shrink removes from tail immediately? No, wait.
// Let's check shrink implementation.
// for (let i = 0; i < amount; i++) { if (body.length > 3) body.pop(); }
// So it happens immediately.
snake.shrink(1); // Length is 4. Should become 3.
assert(snake.body.length === 3, "Snake should shrink immediately");

// Test Collision with Wall
// Reset snake
snake.reset();
// Move to -1 x
snake.body[0].x = -1;
assert(snake.checkCollision(CANVAS_WIDTH/GRID_SIZE, CANVAS_HEIGHT/GRID_SIZE), "Should detect left wall collision");

// Test Ghost Mode
snake.isGhost = true;
assert(!snake.checkCollision(CANVAS_WIDTH/GRID_SIZE, CANVAS_HEIGHT/GRID_SIZE), "Ghost should not collide with walls (it wraps)");

// Test Level Manager
const levelManager = new LevelManager();
assert(levelManager.currentLevelIndex === 0, "Initial level index 0");
assert(levelManager.getCurrentLevel().id === 1, "Initial level ID 1");
levelManager.advance();
assert(levelManager.currentLevelIndex === 1, "Level should advance");

// Test Food Manager Collision with Radius
const foodManager = new FoodManager();
foodManager.items.push({ x: 10, y: 10, type: '🍎' }); // Add dummy item

// Direct hit (radius 0)
const hit = foodManager.checkCollision({ x: 10, y: 10 }, 0);
assert(hit && hit.type === '🍎', "Should collide with food directly");
assert(foodManager.items.length === 0, "Food should be removed");

// Radius hit
foodManager.items.push({ x: 12, y: 10, type: '🍌' }); // 2 units away
const miss = foodManager.checkCollision({ x: 10, y: 10 }, 0); // Radius 0
assert(!miss, "Should not collide with radius 0");

const hitRadius = foodManager.checkCollision({ x: 10, y: 10 }, 2); // Radius 2
assert(hitRadius && hitRadius.type === '🍌', "Should collide with radius 2");

console.log("All tests passed!");
