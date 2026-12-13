/*
  Memory Game - JavaScript
  Demonstrates: arrays, Fisher-Yates shuffle, event delegation,
  game state, timers, localStorage
*/

// ===========================================
// Configuration
// ===========================================

const SYMBOLS = [
  '🍎', '🍌', '🍇', '🍊', '🍓', '🍒', '🥝', '🍍',
  '🥥', '🍉', '🍋', '🥑', '🌶️', '🥕', '🍄'
];

// Each level has the grid columns and the number of pairs
const LEVELS = {
  easy:   { columns: 4, pairs: 6 },   // 12 cards
  medium: { columns: 4, pairs: 8 },   // 16 cards
  hard:   { columns: 6, pairs: 15 },  // 30 cards
};

const FLIP_BACK_DELAY = 900; // ms before two wrong cards turn face-down again
const BEST_KEY = 'memoryGame:best';

// ===========================================
// DOM elements
// ===========================================

const board = document.getElementById('board');
const movesEl = document.getElementById('moves');
const timeEl = document.getElementById('time');
const pairsEl = document.getElementById('pairs');
const totalPairsEl = document.getElementById('totalPairs');
const bestEl = document.getElementById('best');
const difficultySelect = document.getElementById('difficulty');
const restartBtn = document.getElementById('restartBtn');
const announcer = document.getElementById('announcer');
const winDialog = document.getElementById('winDialog');
const winText = document.getElementById('winText');
const winRecord = document.getElementById('winRecord');
const playAgainBtn = document.getElementById('playAgainBtn');

// ===========================================
// Game state
// ===========================================

let level = LEVELS[difficultySelect.value];
let firstCard = null;
let secondCard = null;
let lockBoard = false;     // true while two wrong cards are visible
let moves = 0;
let matches = 0;
let seconds = 0;
let timerId = null;        // setInterval id; null until the first flip

// ===========================================
// Helpers
// ===========================================

/**
 * Fisher-Yates shuffle: every order is equally likely.
 * Returns a new array, the original is not changed.
 */
function shuffle(array) {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const secs = String(totalSeconds % 60).padStart(2, '0');
  return `${minutes}:${secs}`;
}

function announce(message) {
  announcer.textContent = message;
}

// ----- Best scores (one per difficulty) -----

function loadBestScores() {
  try {
    return JSON.parse(localStorage.getItem(BEST_KEY)) || {};
  } catch (error) {
    return {};
  }
}

function saveBestScore(difficulty, score) {
  const scores = loadBestScores();
  scores[difficulty] = score;
  try {
    localStorage.setItem(BEST_KEY, JSON.stringify(scores));
  } catch (error) {
    // Storage full or disabled: the game still works, the record just isn't saved
  }
}

/** Fewer moves wins; on a tie, the faster time wins. */
function isBetter(score, best) {
  if (!best) return true;
  return score.moves < best.moves || (score.moves === best.moves && score.seconds < best.seconds);
}

function renderBest() {
  const best = loadBestScores()[difficultySelect.value];
  bestEl.textContent = best ? `${best.moves} · ${formatTime(best.seconds)}` : '–';
}

// ===========================================
// Timer
// ===========================================

function startTimer() {
  if (timerId !== null) return;
  timerId = setInterval(() => {
    seconds++;
    timeEl.textContent = formatTime(seconds);
  }, 1000);
}

function stopTimer() {
  clearInterval(timerId);
  timerId = null;
}

// ===========================================
// Building the board
// ===========================================

function createCard(symbol, index) {
  const card = document.createElement('button');
  card.type = 'button';
  card.className = 'card';
  card.dataset.symbol = symbol;
  card.setAttribute('aria-label', `Card ${index + 1}, face down`);
  card.innerHTML = `
    <span class="card-inner" aria-hidden="true">
      <span class="card-face card-back">?</span>
      <span class="card-face card-front">${symbol}</span>
    </span>
  `;
  return card;
}

function newGame() {
  stopTimer();
  level = LEVELS[difficultySelect.value];

  firstCard = null;
  secondCard = null;
  lockBoard = false;
  moves = 0;
  matches = 0;
  seconds = 0;

  movesEl.textContent = '0';
  timeEl.textContent = '0:00';
  pairsEl.textContent = '0';
  totalPairsEl.textContent = String(level.pairs);
  renderBest();

  // Pick random symbols, double them into pairs, shuffle the deck
  const symbols = shuffle(SYMBOLS).slice(0, level.pairs);
  const deck = shuffle([...symbols, ...symbols]);

  board.style.setProperty('--columns', level.columns);
  board.replaceChildren(...deck.map(createCard));
  announce(`New game: ${level.pairs} pairs to find.`);
}

// ===========================================
// Game logic
// ===========================================

function flipCard(card) {
  card.classList.add('flipped');
  card.setAttribute('aria-label', `${card.dataset.symbol}, face up`);
}

function hideCard(card) {
  card.classList.remove('flipped', 'wrong');
  const index = [...board.children].indexOf(card);
  card.setAttribute('aria-label', `Card ${index + 1}, face down`);
}

function handleCardClick(card) {
  // Ignore clicks while two wrong cards are showing, on matched cards,
  // and on the card that is already turned over
  if (lockBoard || card.classList.contains('matched') || card === firstCard) return;

  startTimer();
  flipCard(card);

  if (!firstCard) {
    firstCard = card;
    return;
  }

  secondCard = card;
  moves++;
  movesEl.textContent = String(moves);
  checkMatch();
}

function checkMatch() {
  const isMatch = firstCard.dataset.symbol === secondCard.dataset.symbol;

  if (isMatch) {
    [firstCard, secondCard].forEach((card) => {
      card.classList.add('matched');
      card.setAttribute('aria-label', `${card.dataset.symbol}, matched`);
    });
    matches++;
    pairsEl.textContent = String(matches);
    announce(`Match! ${firstCard.dataset.symbol}. ${level.pairs - matches} pairs left.`);
    resetSelection();

    if (matches === level.pairs) {
      endGame();
    }
    return;
  }

  // Not a match: show both cards briefly, then flip them back
  lockBoard = true;
  firstCard.classList.add('wrong');
  secondCard.classList.add('wrong');
  announce(`${firstCard.dataset.symbol} and ${secondCard.dataset.symbol}: no match.`);

  const [a, b] = [firstCard, secondCard];
  setTimeout(() => {
    hideCard(a);
    hideCard(b);
    resetSelection();
  }, FLIP_BACK_DELAY);
}

function resetSelection() {
  firstCard = null;
  secondCard = null;
  lockBoard = false;
}

function endGame() {
  stopTimer();

  const difficulty = difficultySelect.value;
  const score = { moves, seconds };
  const isRecord = isBetter(score, loadBestScores()[difficulty]);

  if (isRecord) {
    saveBestScore(difficulty, score);
    renderBest();
  }

  winText.textContent = `You found all ${level.pairs} pairs in ${moves} moves and ${formatTime(seconds)}.`;
  winRecord.hidden = !isRecord;

  // Wait for the last flip animation before showing the dialog
  setTimeout(() => {
    if (typeof winDialog.showModal === 'function') {
      winDialog.showModal();
    } else {
      announce(winText.textContent);
    }
  }, 600);
}

// ===========================================
// Event listeners
// ===========================================

// Event delegation: ONE listener on the board handles every card,
// including cards created later by newGame()
board.addEventListener('click', (event) => {
  const card = event.target.closest('.card');
  if (card) handleCardClick(card);
});

restartBtn.addEventListener('click', newGame);
difficultySelect.addEventListener('change', newGame);

playAgainBtn.addEventListener('click', () => {
  winDialog.close();
  newGame();
  board.querySelector('.card')?.focus();
});

// Start the first game
newGame();
