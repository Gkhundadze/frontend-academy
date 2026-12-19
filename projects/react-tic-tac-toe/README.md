# React Tic Tac Toe Game

A classic Tic Tac Toe game built with **React 19** and **Vite 6** to demonstrate fundamental React concepts including lifting state up and time-travel history.

> **Reference solution included.** Run `npm install` and `npm run dev` inside this folder to launch the finished React app. Try building your own version from the steps below first, then compare.

## Learning Objectives

This project teaches:
- **React Components**: Building reusable UI components
- **State Management**: Using `useState` hook
- **Props**: Passing data between components
- **Event Handling**: Responding to user clicks
- **Conditional Rendering**: Displaying winner or next player
- **Lists and Keys**: Rendering game history
- **Component Composition**: Breaking UI into logical pieces

## Project Structure

```
react-tic-tac-toe/
├── src/
│   ├── App.jsx          # Main game component
│   ├── Board.jsx        # Game board component
│   ├── Square.jsx       # Individual square component
│   ├── App.css          # Styles
│   └── main.jsx         # Entry point
├── index.html
├── package.json
└── README.md
```

## Setup Instructions

This folder is already a complete **React 19 + Vite 6** project (`package.json`, `vite.config.js`, `src/main.jsx`).
You need [Node.js](https://nodejs.org/) 18 or newer.

### 1. Install dependencies

```bash
cd projects/react-tic-tac-toe
npm install
```

### 2. Run the development server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

> Opening `index.html` directly (or via `python -m http.server`) only shows a
> "run it with Vite" message — browsers can't execute JSX without a build step.

### 3. (Optional) Production build

```bash
npm run build     # outputs static files to dist/
npm run preview   # serves dist/ locally
```

### Starting from scratch instead

To build the same project yourself, create a fresh Vite app and copy in the files from `src/`:

```bash
npm create vite@latest react-tic-tac-toe -- --template react
```

## Game Features

- **Two-player gameplay**: X and O alternate turns
- **Winner & draw detection**: Announces the winner or `"It's a draw!"` when all 9 squares fill with no winner
- **Time-travel history**: View and jump back to any previous move
- **Reset game**: Start a fresh round anytime
- **Responsive design**: Works cleanly on mobile and desktop

## React Concepts Explained

### Components

The game is divided into three main components:

1. **Square**: A single clickable square
2. **Board**: The 3x3 grid of squares
3. **App**: The main game logic and history

### State Management

We use `useState` to track:
- Current board state (array of 9 squares)
- Which player's turn it is (X or O)
- Game history (array of board states)
- Current move number

### Props

Data flows down from parent to child:
- App → Board → Square
- Each component receives only the data it needs

### Event Handling

Clicks are handled through callback functions:
1. Square receives onClick prop from Board
2. Board receives onPlay prop from App
3. Events bubble up, state updates flow down

## How to Build This Yourself

1. **Start Simple**: Build a static board with hardcoded values
2. **Add Interactivity**: Make squares clickable
3. **Add State**: Track which squares are filled
4. **Determine Winner**: Implement winner detection logic
5. **Add History**: Store game history for time travel
6. **Polish**: Add styling and extra features

## Extension Ideas

Want to practice more? Try adding:

- Return the winning 3-square line from `calculateWinner()` and visually highlight the three winning squares
- Display the `(row, col)` coordinates for each move in the history list
- Rewrite `Board` to render the `3×3` grid using two nested loops instead of hardcoded rows
- Add a toggle button to sort the move history in ascending or descending order
- Track a running scoreboard (`X wins`, `O wins`, `Draws`) across rounds
- Build a single-player mode against an unbeatable Minimax AI opponent

## Resources

- [React Documentation](https://react.dev/)
- [React Tutorial: Tic Tac Toe](https://react.dev/learn/tutorial-tic-tac-toe)
- [Thinking in React](https://react.dev/learn/thinking-in-react)
