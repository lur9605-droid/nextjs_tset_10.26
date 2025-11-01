// Game constants
const GRID_SIZE = 20;
const GAME_SPEED = 100; // milliseconds
const CANVAS_SIZE = 400;
const CELL_SIZE = CANVAS_SIZE / GRID_SIZE;

// Game variables
let canvas, ctx;
let snake = [];
let food = {};
let direction = 'right';
let nextDirection = 'right';
let gameInterval;
let score = 0;
let gameRunning = false;

// DOM elements
const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');
const scoreElement = document.getElementById('score');
const finalScoreElement = document.getElementById('final-score');
const gameOverElement = document.getElementById('game-over');

// Initialize the game
window.onload = function() {
    canvas = document.getElementById('game-board');
    ctx = canvas.getContext('2d');
    
    canvas.width = CANVAS_SIZE;
    canvas.height = CANVAS_SIZE;
    
    startBtn.addEventListener('click', startGame);
    restartBtn.addEventListener('click', restartGame);
    
    document.addEventListener('keydown', handleKeyPress);
    
    // Draw initial board
    drawBoard();
};

// Start the game
function startGame() {
    if (gameRunning) return;
    
    // Initialize game state
    snake = [
        {x: 10, y: 10},
        {x: 9, y: 10},
        {x: 8, y: 10}
    ];
    direction = 'right';
    nextDirection = 'right';
    score = 0;
    scoreElement.textContent = score;
    
    // Generate initial food
    generateFood();
    
    // Hide/show relevant elements
    startBtn.classList.add('hidden');
    restartBtn.classList.remove('hidden');
    gameOverElement.classList.add('hidden');
    
    // Start game loop
    gameRunning = true;
    gameInterval = setInterval(gameLoop, GAME_SPEED);
}

// Restart the game
function restartGame() {
    clearInterval(gameInterval);
    gameRunning = false;
    startGame();
}

// Main game loop
function gameLoop() {
    update();
    draw();
}

// Update game state
function update() {
    // Update direction
    direction = nextDirection;
    
    // Calculate new head position
    const head = {...snake[0]};
    
    switch(direction) {
        case 'up':
            head.y -= 1;
            break;
        case 'down':
            head.y += 1;
            break;
        case 'left':
            head.x -= 1;
            break;
        case 'right':
            head.x += 1;
            break;
    }
    
    // Check for collisions
    if (
        head.x < 0 || head.x >= GRID_SIZE ||
        head.y < 0 || head.y >= GRID_SIZE ||
        checkSnakeCollision(head)
    ) {
        gameOver();
        return;
    }
    
    // Add new head
    snake.unshift(head);
    
    // Check if food is eaten
    if (head.x === food.x && head.y === food.y) {
        // Increase score
        score += 10;
        scoreElement.textContent = score;
        
        // Generate new food
        generateFood();
    } else {
        // Remove tail if no food eaten
        snake.pop();
    }
}

// Draw game elements
function draw() {
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw board
    drawBoard();
    
    // Draw snake
    snake.forEach((segment, index) => {
        const color = index === 0 ? '#006400' : '#32CD32'; // Darker green for head
        drawCell(segment.x, segment.y, color);
    });
    
    // Draw food
    drawCell(food.x, food.y, '#FF0000');
}

// Draw the game board
function drawBoard() {
    ctx.fillStyle = '#e8e8e8';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw grid lines (optional)
    ctx.strokeStyle = '#ddd';
    ctx.lineWidth = 1;
    
    for (let i = 1; i < GRID_SIZE; i++) {
        // Vertical lines
        ctx.beginPath();
        ctx.moveTo(i * CELL_SIZE, 0);
        ctx.lineTo(i * CELL_SIZE, canvas.height);
        ctx.stroke();
        
        // Horizontal lines
        ctx.beginPath();
        ctx.moveTo(0, i * CELL_SIZE);
        ctx.lineTo(canvas.width, i * CELL_SIZE);
        ctx.stroke();
    }
}

// Draw a cell at the given grid position
function drawCell(x, y, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x * CELL_SIZE, y * CELL_SIZE, CELL_SIZE, CELL_SIZE);
    
    // Add cell border
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 1;
    ctx.strokeRect(x * CELL_SIZE, y * CELL_SIZE, CELL_SIZE, CELL_SIZE);
}

// Generate food at a random position
function generateFood() {
    // Keep generating until we find a position not occupied by the snake
    let newFood;
    do {
        newFood = {
            x: Math.floor(Math.random() * GRID_SIZE),
            y: Math.floor(Math.random() * GRID_SIZE)
        };
    } while (snake.some(segment => segment.x === newFood.x && segment.y === newFood.y));
    
    food = newFood;
}

// Check if the given position collides with the snake
function checkSnakeCollision(position) {
    return snake.some((segment, index) => {
        // Skip checking the head (index 0) and the tail that's about to be removed
        if (index === 0 || index === snake.length - 1) return false;
        return segment.x === position.x && segment.y === position.y;
    });
}

// Handle keyboard input
function handleKeyPress(event) {
    // Prevent opposite directions (can't go right if currently going left, etc.)
    switch(event.key) {
        case 'ArrowUp':
            if (direction !== 'down') nextDirection = 'up';
            break;
        case 'ArrowDown':
            if (direction !== 'up') nextDirection = 'down';
            break;
        case 'ArrowLeft':
            if (direction !== 'right') nextDirection = 'left';
            break;
        case 'ArrowRight':
            if (direction !== 'left') nextDirection = 'right';
            break;
    }
}

// Game over
function gameOver() {
    clearInterval(gameInterval);
    gameRunning = false;
    
    // Show game over screen
    finalScoreElement.textContent = score;
    gameOverElement.classList.remove('hidden');
}