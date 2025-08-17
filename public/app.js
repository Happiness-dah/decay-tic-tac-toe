// This is the address of your backend server

async function handleCellClick(e) {
    // ...
    // This sends the move data to your backend's /move URL
    const response = await fetch(`${API_URL}/move`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ row, col }), // The data you're sending
    });
    // ...
}
// app.js

const gameBoard = document.getElementById('game-board');
const statusDisplay = document.getElementById('status-display');
const restartButton = document.getElementById('restart-button');

const API_URL = 'http://localhost:3000';

// Function to render the board based on game state from the server
function renderBoard(gameState) {
    gameBoard.innerHTML = ''; // Clear the board first
    gameState.board.forEach((row, rowIndex) => {
        row.forEach((cell, colIndex) => {
            const cellDiv = document.createElement('div');
            cellDiv.classList.add('cell');
            cellDiv.dataset.row = rowIndex;
            cellDiv.dataset.col = colIndex;

            if (cell.piece) {
                cellDiv.innerHTML = `<span class="piece age-${cell.age}">${cell.piece}</span>`;
            }

            gameBoard.appendChild(cellDiv);
        });
    });

    // Update the status display
    if (gameState.winner) {
        statusDisplay.textContent = `Player ${gameState.winner} Wins!`;
    } else {
        statusDisplay.textContent = `Player ${gameState.currentPlayer}'s Turn`;
    }
}

// Function to handle a cell click
async function handleCellClick(e) {
    if (!e.target.classList.contains('cell')) return;

    const row = e.target.dataset.row;
    const col = e.target.dataset.col;

    const response = await fetch(`${API_URL}/move`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ row, col }),
    });

    const gameState = await response.json();
    renderBoard(gameState);
}

// Function to handle game restart
async function restartGame() {
    const response = await fetch(`${API_URL}/restart`, { method: 'POST' });
    const gameState = await response.json();
    renderBoard(gameState);
}

// Initial game load
async function initialize() {
    const response = await fetch(`${API_URL}/game`);
    const gameState = await response.json();
    renderBoard(gameState);

    gameBoard.addEventListener('click', handleCellClick);
    restartButton.addEventListener('click', restartGame);
}

initialize();