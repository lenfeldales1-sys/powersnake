import { CANVAS_WIDTH, CANVAS_HEIGHT, GRID_SIZE, COLORS } from './constants.js';
import { Snake } from './snake.js';
import { InputHandler } from './input.js';
import { LevelManager } from './level.js';
import { FoodManager } from './food.js';
import { ParticleSystem } from './particles.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;

const GRID_W = CANVAS_WIDTH / GRID_SIZE;
const GRID_H = CANVAS_HEIGHT / GRID_SIZE;

// Game Objects
const snake = new Snake();
const input = new InputHandler();
const levelManager = new LevelManager();
const foodManager = new FoodManager();
const particles = new ParticleSystem();

// UI Elements
const scoreDisplay = document.getElementById('score-display');
const levelDisplay = document.getElementById('level-display');
const powerDisplay = document.getElementById('power-display');
const startScreen = document.getElementById('start-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const levelScreen = document.getElementById('level-screen');
const finalScoreDisplay = document.getElementById('final-score');
const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');

// Game State
let lastTime = 0;
let dropCounter = 0;
let dropInterval = 100;
let score = 0;
let gameState = 'START'; // START, PLAYING, GAMEOVER, LEVEL_TRANSITION

// Event Listeners
startBtn.addEventListener('click', startGame);
restartBtn.addEventListener('click', startGame);

function startGame() {
    score = 0;
    snake.reset();
    input.reset();
    levelManager.reset();
    foodManager.reset();
    particles.reset();
    
    gameState = 'PLAYING';
    
    startScreen.style.display = 'none';
    gameOverScreen.style.display = 'none';
    levelScreen.style.display = 'none';
    
    updateHUD();
    lastTime = performance.now();
    requestAnimationFrame(gameLoop);
}

function gameLoop(time = 0) {
    if (gameState !== 'PLAYING' && gameState !== 'LEVEL_TRANSITION') {
        // Still draw even if paused/gameover? Maybe background
        return; 
    }
    
    const deltaTime = time - lastTime;
    lastTime = time;

    if (gameState === 'PLAYING') {
        dropCounter += deltaTime;
        
        const effectiveInterval = dropInterval / snake.speedMultiplier;

        if (dropCounter > effectiveInterval) {
            update();
            dropCounter = 0;
        }
    }
    
    // Always update particles
    particles.update();

    draw();
    requestAnimationFrame(gameLoop);
}

function update() {
    const nextDir = input.getDirection(snake.direction);
    dropInterval = levelManager.getCurrentLevel().speed;

    if (nextDir) {
        if (nextDir.x !== -snake.direction.x || nextDir.y !== -snake.direction.y) {
             snake.direction = nextDir;
        }
    }
    
    snake.update();

    // Check Collisions
    const currentLevel = levelManager.getCurrentLevel();
    
    if (snake.checkCollision(GRID_W, GRID_H) || snake.checkWallCollision(currentLevel.walls)) {
        gameOver();
        return;
    }

    // Check Food Collision
    const item = foodManager.checkCollision(snake.body[0]);
    if (item) {
        handleItem(item);
    }
    
    // Spawn new items
    foodManager.spawn(snake.body, currentLevel.walls);
    
    updateHUD();
}

function handleItem(item) {
    // Particle effect at item location
    let color = COLORS.FOOD_APPLE;
    if (item.type === 'speed_slow') color = '#00ffff';
    if (item.type === 'ghost') color = '#ffffff';
    if (item.type === 'cut') color = '#ff00ff';
    
    particles.emit(item.x * GRID_SIZE + GRID_SIZE/2, item.y * GRID_SIZE + GRID_SIZE/2, color, 20);

    if (item.type === 'apple') {
        snake.grow();
        score += 10;
        
        // Check Level Advance
        if (score >= levelManager.getCurrentLevel().targetScore) {
            levelAdvance();
        }
    } else if (item.type === 'speed_slow') {
        snake.speedMultiplier = 0.5;
        snake.speedTimer = 50;
    } else if (item.type === 'ghost') {
        snake.isGhost = true;
        snake.ghostTimer = 50;
    } else if (item.type === 'cut') {
        snake.shrink(3);
    }
}

function levelAdvance() {
    const currentLevelObj = levelManager.getCurrentLevel();
    // Check if max level reached
    if (!levelManager.advance()) {
        console.log("Max level reached");
        // Optional: Victory Screen
        return;
    }
    
    updateHUD();

    gameState = 'LEVEL_TRANSITION';
    levelScreen.style.display = 'flex';
    
    setTimeout(() => {
        snake.reset();
        input.reset();
        foodManager.reset();
        levelScreen.style.display = 'none';
        gameState = 'PLAYING';
        lastTime = performance.now();
        // Do NOT call requestAnimationFrame here, as gameLoop is still running
    }, 2000);
}

function gameOver() {
    gameState = 'GAMEOVER';
    finalScoreDisplay.textContent = score;
    gameOverScreen.style.display = 'flex';
    
    // Explosion effect at head
    const head = snake.body[0];
    particles.emit(head.x * GRID_SIZE, head.y * GRID_SIZE, '#ff0000', 50);
    draw(); // Draw one last time to show particles
}

function updateHUD() {
    scoreDisplay.textContent = score;
    levelDisplay.textContent = levelManager.currentLevelIndex + 1;
    
    let powerText = "NONE";
    if (snake.isGhost) powerText = "GHOST";
    else if (snake.speedMultiplier < 1) powerText = "SLOW";
    
    powerDisplay.textContent = powerText;
    
    if (snake.isGhost) powerDisplay.style.color = '#fff';
    else if (snake.speedMultiplier < 1) powerDisplay.style.color = '#0ff';
    else powerDisplay.style.color = '#f00';
}

function draw() {
    // Clear screen
    ctx.fillStyle = COLORS.BACKGROUND;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    levelManager.draw(ctx);
    foodManager.draw(ctx);
    snake.draw(ctx);
    particles.draw(ctx);
}

// Initialize
// Start screen is visible by default in HTML
draw(); // Draw initial state (background)
console.log("Super Snake Ready");
