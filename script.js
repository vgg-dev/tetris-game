const canvas = document.getElementById("game");
const context = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const boardScoreEl = document.getElementById("board-score");
const linesEl = document.getElementById("lines");
const levelEl = document.getElementById("level");
const difficultyEl = document.getElementById("difficulty");
const overlayEl = document.getElementById("overlay");
const menuEl = document.getElementById("menu");
const gameOverEl = document.getElementById("game-over");
const restartButton = document.getElementById("restart");
const difficultyButtons = document.querySelectorAll(".difficulty-button");
const difficultyScoreEls = document.querySelectorAll(".difficulty-score");

const COLS = 10;
const ROWS = 20;
const BLOCK_SIZE = 30;

canvas.width = COLS * BLOCK_SIZE;
canvas.height = ROWS * BLOCK_SIZE;
context.scale(BLOCK_SIZE, BLOCK_SIZE);

const colors = {
  0: "#0f172a",
  1: "#38bdf8",
  2: "#f97316",
  3: "#facc15",
  4: "#4ade80",
  5: "#a78bfa",
  6: "#fb7185",
  7: "#60a5fa"
};

const difficulties = {
  easy: 1200,
  medium: 850,
  hard: 500,
  hardest: 260
};
const piecePools = {
  easy: ["O", "O", "I", "I", "T", "T", "L", "J"],
  medium: ["O", "I", "T", "L", "J", "S", "Z"],
  hard: ["S", "Z", "S", "Z", "T", "L", "J", "I", "O"],
  hardest: ["S", "Z"]
};
const hardestEasyBlocks = ["I", "O"];
const highScoreKey = "block-stack-high-scores";

function createMatrix(width, height) {
  return Array.from({ length: height }, () => Array(width).fill(0));
}

function createPiece(type) {
  switch (type) {
    case "T":
      return [
        [0, 1, 0],
        [1, 1, 1],
        [0, 0, 0]
      ];
    case "J":
      return [
        [2, 0, 0],
        [2, 2, 2],
        [0, 0, 0]
      ];
    case "L":
      return [
        [0, 0, 3],
        [3, 3, 3],
        [0, 0, 0]
      ];
    case "O":
      return [
        [4, 4],
        [4, 4]
      ];
    case "S":
      return [
        [0, 5, 5],
        [5, 5, 0],
        [0, 0, 0]
      ];
    case "Z":
      return [
        [6, 6, 0],
        [0, 6, 6],
        [0, 0, 0]
      ];
    case "I":
      return [
        [0, 7, 0, 0],
        [0, 7, 0, 0],
        [0, 7, 0, 0],
        [0, 7, 0, 0]
      ];
    default:
      return [[1]];
  }
}

function drawMatrix(matrix, offset) {
  matrix.forEach((row, y) => {
    row.forEach((value, x) => {
      if (value !== 0) {
        context.fillStyle = colors[value];
        context.fillRect(x + offset.x, y + offset.y, 1, 1);
        context.fillStyle = "rgba(255, 255, 255, 0.18)";
        context.fillRect(x + offset.x + 0.08, y + offset.y + 0.08, 0.84, 0.16);
        context.strokeStyle = "rgba(15, 23, 42, 0.6)";
        context.lineWidth = 0.06;
        context.strokeRect(x + offset.x, y + offset.y, 1, 1);
      }
    });
  });
}

function drawGrid() {
  context.strokeStyle = "rgba(148, 163, 184, 0.08)";
  context.lineWidth = 0.03;

  for (let x = 0; x <= COLS; x += 1) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, ROWS);
    context.stroke();
  }

  for (let y = 0; y <= ROWS; y += 1) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(COLS, y);
    context.stroke();
  }
}

function draw() {
  context.fillStyle = colors[0];
  context.fillRect(0, 0, COLS, ROWS);
  drawGrid();
  drawMatrix(board, { x: 0, y: 0 });
  drawMatrix(player.matrix, player.pos);
}

function collide(arena, currentPlayer) {
  const matrix = currentPlayer.matrix;
  const offset = currentPlayer.pos;

  for (let y = 0; y < matrix.length; y += 1) {
    for (let x = 0; x < matrix[y].length; x += 1) {
      if (
        matrix[y][x] !== 0 &&
        (arena[y + offset.y] && arena[y + offset.y][x + offset.x]) !== 0
      ) {
        return true;
      }
    }
  }

  return false;
}

function merge(arena, currentPlayer) {
  currentPlayer.matrix.forEach((row, y) => {
    row.forEach((value, x) => {
      if (value !== 0) {
        arena[y + currentPlayer.pos.y][x + currentPlayer.pos.x] = value;
      }
    });
  });
}

function rotate(matrix) {
  const rotated = matrix.map((_, index) => matrix.map((row) => row[index]).reverse());
  return rotated;
}

function playerRotate() {
  const originalX = player.pos.x;
  let offset = 1;
  const rotated = rotate(player.matrix);
  player.matrix = rotated;

  while (collide(board, player)) {
    player.pos.x += offset;
    offset = -(offset + (offset > 0 ? 1 : -1));
    if (offset > player.matrix[0].length) {
      player.matrix = rotate(rotate(rotate(player.matrix)));
      player.pos.x = originalX;
      return;
    }
  }
}

function clearLines() {
  let cleared = 0;

  outer: for (let y = board.length - 1; y >= 0; y -= 1) {
    for (let x = 0; x < board[y].length; x += 1) {
      if (board[y][x] === 0) {
        continue outer;
      }
    }

    const row = board.splice(y, 1)[0].fill(0);
    board.unshift(row);
    y += 1;
    cleared += 1;
  }

  if (cleared > 0) {
    player.lines += cleared;
    player.score += [0, 100, 300, 500, 800][cleared] * player.level;
    player.level = Math.floor(player.lines / 10) + 1;
    updateHud();
  }
}

function playerDrop() {
  player.pos.y += 1;

  if (collide(board, player)) {
    player.pos.y -= 1;
    merge(board, player);
    clearLines();
    playerReset();
  }

  dropCounter = 0;
}

function playerHardDrop() {
  while (!collide(board, player)) {
    player.pos.y += 1;
  }

  player.pos.y -= 1;
  merge(board, player);
  clearLines();
  playerReset();
  dropCounter = 0;
}

function playerMove(direction) {
  player.pos.x += direction;
  if (collide(board, player)) {
    player.pos.x -= direction;
  }
}

function randomPiece() {
  if (currentDifficulty === "hardest") {
    return Math.random() < 0.25
      ? hardestEasyBlocks[(Math.random() * hardestEasyBlocks.length) | 0]
      : piecePools.hardest[(Math.random() * piecePools.hardest.length) | 0];
  }

  const pool = piecePools[currentDifficulty] || piecePools.medium;
  return pool[(Math.random() * pool.length) | 0];
}

function playerReset() {
  const piece = randomPiece();
  player.matrix = createPiece(piece);
  player.pos.y = 0;
  player.pos.x = ((COLS / 2) | 0) - ((player.matrix[0].length / 2) | 0);

  if (collide(board, player)) {
    saveHighScore();
    running = false;
    showOverlay("game-over");
  }
}

function updateHud() {
  scoreEl.textContent = `${player.score}`;
  boardScoreEl.textContent = `${player.score}`;
  linesEl.textContent = `${player.lines}`;
  levelEl.textContent = `${player.level}`;
  difficultyEl.textContent = currentDifficulty
    ? currentDifficulty.charAt(0).toUpperCase() + currentDifficulty.slice(1)
    : "Choose One";
}

function loadHighScores() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(highScoreKey) || "{}");
    return {
      easy: Number(saved.easy) || 0,
      medium: Number(saved.medium) || 0,
      hard: Number(saved.hard) || 0,
      hardest: Number(saved.hardest) || 0
    };
  } catch {
    return {
      easy: 0,
      medium: 0,
      hard: 0,
      hardest: 0
    };
  }
}

function updateHighScoreDisplay() {
  difficultyScoreEls.forEach((element) => {
    const mode = element.dataset.scoreFor;
    element.textContent = `High Score: ${highScores[mode] || 0}`;
  });
}

function saveHighScore() {
  if (!currentDifficulty) {
    return;
  }

  highScores[currentDifficulty] = Math.max(highScores[currentDifficulty] || 0, player.score);
  window.localStorage.setItem(highScoreKey, JSON.stringify(highScores));
  updateHighScoreDisplay();
}

function resetGame() {
  board.forEach((row) => row.fill(0));
  player.score = 0;
  player.lines = 0;
  player.level = 1;
  dropCounter = 0;
  lastTime = 0;
  running = true;
  playerReset();
  updateHud();
  draw();
}

function showOverlay(mode) {
  overlayEl.classList.remove("hidden");
  menuEl.classList.toggle("hidden", mode !== "menu");
  gameOverEl.classList.toggle("hidden", mode !== "game-over");
}

function startGame(difficulty) {
  currentDifficulty = difficulty;
  overlayEl.classList.add("hidden");
  resetGame();
}

let lastTime = 0;
let dropCounter = 0;
let running = false;
let currentDifficulty = "";
const highScores = loadHighScores();

const board = createMatrix(COLS, ROWS);
const player = {
  pos: { x: 0, y: 0 },
  matrix: createPiece("T"),
  score: 0,
  lines: 0,
  level: 1
};

function update(time = 0) {
  const deltaTime = time - lastTime;
  lastTime = time;

  if (running) {
    dropCounter += deltaTime;
    const baseInterval = difficulties[currentDifficulty] || difficulties.medium;
    const dropInterval = Math.max(120, baseInterval - (player.level - 1) * 55);

    if (dropCounter > dropInterval) {
      playerDrop();
    }
  }

  draw();
  requestAnimationFrame(update);
}

document.addEventListener("keydown", (event) => {
  if (!running && event.code !== "Enter") {
    return;
  }

  if (event.code === "ArrowLeft") {
    event.preventDefault();
    playerMove(-1);
  } else if (event.code === "ArrowRight") {
    event.preventDefault();
    playerMove(1);
  } else if (event.code === "ArrowDown") {
    event.preventDefault();
    playerDrop();
  } else if (event.code === "ArrowUp") {
    event.preventDefault();
    playerRotate();
  } else if (event.code === "Space") {
    event.preventDefault();
    playerHardDrop();
  } else if (event.code === "Enter") {
    if (currentDifficulty) {
      startGame(currentDifficulty);
    }
  }
});

difficultyButtons.forEach((button) => {
  button.addEventListener("click", () => {
    startGame(button.dataset.difficulty);
  });
});

restartButton.addEventListener("click", () => {
  if (running) {
    saveHighScore();
  }
  running = false;
  showOverlay("menu");
});

showOverlay("menu");
updateHud();
updateHighScoreDisplay();
update();
