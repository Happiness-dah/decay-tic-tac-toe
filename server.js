// server.js

// 1. Import dependencies
const express = require('express');
const cors = require('cors');

// 2. Setup the server
const app = express();
const PORT = 3000;

// 3. Use middleware
app.use(cors()); // Allow requests from our frontend
app.use(express.json()); // Allow the server to understand JSON data
app.use(express.static('public')); // Serve all files from the 'public' folder

// --- Game Logic ---
const BOARD_SIZE = 3;
const DECAY_LIMIT = 3; // Piece disappears after this many FULL turns

let board;
let currentPlayer;
let turnCount;

// Function to initialize or reset the game
function initializeGame() {
    board = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill({ piece: null, age: 0 }));
    currentPlayer = 'X';
    turnCount = 0;
    console.log("Game initialized!");
}

// Function to check for a winner
function checkWinner() {
    // Check rows and columns
    for (let i = 0; i < BOARD_SIZE; i++) {
        if (board[i][0].piece && board[i][0].piece === board[i][1].piece && board[i][0].piece === board[i][2].piece) return board[i][0].piece;
        if (board[0][i].piece && board[0][i].piece === board[1][i].piece && board[0][i].piece === board[2][i].piece) return board[0][i].piece;
    }
    // Check diagonals
    if (board[0][0].piece && board[0][0].piece === board[1][1].piece && board[0][0].piece === board[2][2].piece) return board[0][0].piece;
    if (board[0][2].piece && board[0][2].piece === board[1][1].piece && board[0][2].piece === board[2][0].piece) return board[0][2].piece;
    
    return null; // No winner yet
}

// --- API Endpoints ---

// Endpoint to get the current game state
app.get('/game', (req, res) => {
    res.json({ board, currentPlayer, winner: checkWinner(), turnCount });
});

// Endpoint to handle a player's move
app.post('/move', (req, res) => {
    const { row, col } = req.body;

    // Basic validation
    if (board[row][col].piece) {
        return res.status(400).json({ message: "This square is already taken." });
    }

    // 1. Place the new piece
    board[row][col] = { piece: currentPlayer, age: 0 };

    // 2. Check for a winner BEFORE decaying pieces
    const winner = checkWinner();
    if (winner) {
        return res.json({ board, currentPlayer, winner, turnCount });
    }
    
    // 3. Switch player and handle decay if it's O's turn (end of a full turn)
    if (currentPlayer === 'O') {
        turnCount++;
        // Decay logic: Increase age of all pieces and remove old ones
        for(let r = 0; r < BOARD_SIZE; r++) {
            for(let c = 0; c < BOARD_SIZE; c++) {
                if(board[r][c].piece) {
                    board[r][c].age++;
                    if(board[r][c].age >= DECAY_LIMIT) {
                        board[r][c] = { piece: null, age: 0 }; // Piece decays
                    }
                }
            }
        }
    }
    
    // Switch player for the next turn
    currentPlayer = (currentPlayer === 'X') ? 'O' : 'X';
    
    res.json({ board, currentPlayer, winner: checkWinner(), turnCount });
});

// Endpoint to restart the game
app.post('/restart', (req, res) => {
    initializeGame();
    res.json({ board, currentPlayer, winner: null, turnCount });
});

// 4. Start the server
app.listen(PORT, () => {
    initializeGame(); // Set up the first game when the server starts
    console.log(`Server is running at http://localhost:${PORT}`);
});