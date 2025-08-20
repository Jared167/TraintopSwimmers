const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const coinsEl = document.getElementById("coins");
const restartBtn = document.getElementById("restartBtn");
const shopBtn = document.getElementById("shopBtn");

const shopMenu = document.getElementById("shopMenu");
const shopCoins = document.getElementById("shopCoins");
const closeShop = document.getElementById("closeShop");
const charactersDiv = document.getElementById("characters");

let gameOver = false;
let score = 0;
let runCoins = 0;
let totalCoins = parseInt(localStorage.getItem("coins") || "0");

// Explosion particles
let particles = [];

// Lanes (3 positions)
const lanes = [100, 200, 300];

// Player
let currentCharacter = localStorage.getItem("character") || "blue";
const player = {
  x: lanes[1],
  y: 500,
  size: 40,
  lane: 1,
  dy: 0,
  jumping: false,
  jetpacking: false,
  jetpackTime: 0
};

// Police officer
const cop = { x: lanes[1], y: 550, size: 40 };

// Obstacles (trains)
let obstacles = [];
let baseSpeed = 4;
let speed = baseSpeed;

// Jetpacks
let jetpacks = [];

// Coins
let coins = [];

// Shop Characters
const shopCharacters = [
  { name: "Blue", color: "blue", price: 0 },
  { name: "Red", color: "red", price: 50 },
  { name: "Green", color: "green", price: 100 },
  { name: "Purple", color: "purple", price: 200 }
];

/* ========== DRAW FUNCTIONS ========== */
function drawPerson(x, y, color) {
  ctx.fillStyle = "#f2c27b";
  ctx.fillRect(x - 10, y - 40, 20, 20);
  ctx.fillStyle = color;
  ctx.fillRect(x - 12, y - 20, 24, 30);
  ctx.fillStyle = "black";
  ctx.fillRect(x - 12, y + 10, 10, 15);
  ctx.fillRect(x + 2, y + 10, 10, 15);
}

function drawPlayer() {
  drawPerson(player.x, player.y, currentCharacter);

  if (player.jetpacking) {
    ctx.fillStyle = "orange";
    ctx.fillRect(player.x - 14, player.y, 6, 15);
    ctx.fillRect(player.x + 8, player.y, 6, 15);
  }
}

function drawObstacles() {
  obstacles.forEach(o => {
    ctx.fillStyle = "#b22222";
    ctx.fillRect(o.x - 40, o.y - 25, 80, 50);
    ctx.fillStyle = "#444";
    ctx.fillRect(o.x - 30, o.y - 20, 20, 15);
    ctx.fillRect(o.x + 10, o.y - 20, 20, 15);
  });
}

function drawCop() { drawPerson(cop.x, cop.y, "green"); }

function drawJetpacks() {
  ctx.fillStyle = "yellow";
  jetpacks.forEach(j => {
    ctx.fillRect(j.x - 15, j.y - 15, 30, 30);
    ctx.fillStyle = "orange";
    ctx.fillRect(j.x - 10, j.y, 20, 10);
  });
}

function drawCoins() {
  ctx.fillStyle = "gold";
  coins.forEach(c => {
    ctx.beginPath();
    ctx.arc(c.x, c.y, 10, 0, Math.PI * 2);
    ctx.fill();
  });
}

/* ========== GAME LOGIC ========== */
function updateObstacles() {
  obstacles.forEach(o => o.y += speed);
  obstacles = obstacles.filter(o => o.y < canvas.height + 50);

  if (!player.jetpacking) {
    obstacles.forEach(o => {
      if (Math.abs(player.x - o.x) < 40 && Math.abs(player.y - o.y) < 40) {
        triggerExplosion(player.x, player.y);
        gameOver = true;
        restartBtn.style.display = "block";
        shopBtn.style.display = "block";
        totalCoins += runCoins;
        localStorage.setItem("coins", totalCoins);
      }
    });
  }
}

function triggerExplosion(x, y) {
  particles = [];
  for (let i = 0; i < 30; i++) {
    particles.push({
      x, y,
      dx: (Math.random() - 0.5) * 8,
      dy: (Math.random() - 0.5) * 8,
      size: Math.random() * 10 + 5,
      color: Math.random() > 0.5 ? "orange" : "red",
      life: 60
    });
  }
}

function updateExplosion() {
  particles.forEach(p => {
    p.x += p.dx;
    p.y += p.dy;
    p.size *= 0.95;
    p.life--;
  });
  particles = particles.filter(p => p.life > 0);
}

function spawnJetpack() {
  const lane = lanes[Math.floor(Math.random() * 3)];
  jetpacks.push({ x: lane, y: -50 });
}

function updateJetpacks() {
  jetpacks.forEach(j => j.y += speed);
  jetpacks = jetpacks.filter(j => j.y < canvas.height + 50);

  jetpacks.forEach(j => {
    if (Math.abs(player.x - j.x) < 40 && Math.abs(player.y - j.y) < 40) {
      player.jetpacking = true;
      player.jetpackTime = 300;
      jetpacks = jetpacks.filter(jp => jp !== j);
    }
  });

  if (player.jetpacking) {
    speed = baseSpeed * 2;
    player.jetpackTime--;
    player.y = 350;
    if (player.jetpackTime <= 0) {
      player.jetpacking = false;
      player.y = 500;
      speed = baseSpeed;
    }
  }
}

function spawnCoin() {
  const lane = lanes[Math.floor(Math.random() * 3)];
  coins.push({ x: lane, y: -50 });
}

function updateCoins() {
  coins.forEach(c => c.y += speed);
  coins = coins.filter(c => c.y < canvas.height + 50);

  coins.forEach(c => {
    if (Math.abs(player.x - c.x) < 30 && Math.abs(player.y - c.y) < 30) {
      runCoins++;
      coins = coins.filter(cc => cc !== c);
    }
  });
}

function updateJump() {
  if (!player.jetpacking && player.jumping) {
    player.y += player.dy;
    player.dy += 1;
    if (player.y >= 500) {
      player.y = 500;
      player.jumping = false;
      player.dy = 0;
    }
  }
}

function updateCop() { cop.x += (player.x - cop.x) * 0.1; }

/* ========== GAME LOOP ========== */
function gameLoop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (!gameOver) {
    drawPlayer();
    drawCop();
    drawObstacles();
    drawJetpacks();
    drawCoins();

    updateObstacles();
    updateJetpacks();
    updateCoins();
    updateJump();
    updateCop();

    score++;
    scoreEl.textContent = "Score: " + score;
    coinsEl.textContent = "Coins: " + (totalCoins + runCoins);

    requestAnimationFrame(gameLoop);
  } else {
    updateExplosion();
    particles.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();
    });

    if (particles.length === 0) {
      ctx.fillStyle = "black";
      ctx.font = "30px Arial";
      ctx.fillText("Game Over!", 120, 300);
    }
  }
}

/* ========== CONTROLS ========== */
document.addEventListener("keydown", e => {
  if (gameOver) return;
  if (e.key === "ArrowLeft" && player.lane > 0) {
    player.lane--; player.x = lanes[player.lane];
  }
  if (e.key === "ArrowRight" && player.lane < 2) {
    player.lane++; player.x = lanes[player.lane];
  }
  if (e.key === "ArrowUp" && !player.jumping && !player.jetpacking) {
    player.jumping = true; player.dy = -15;
  }
});

/* ========== RESTART ========== */
restartBtn.addEventListener("click", () => {
  gameOver = false;
  score = 0;
  runCoins = 0;
  obstacles = [];
  jetpacks = [];
  coins = [];
  particles = [];
  player.lane = 1;
  player.x = lanes[1];
  player.y = 500;
  player.jetpacking = false;
  speed = baseSpeed;
  restartBtn.style.display = "none";
  shopBtn.style.display = "none";
  requestAnimationFrame(gameLoop);
});

/* ========== SHOP SYSTEM ========== */
function openShop() {
  shopMenu.classList.remove("hidden");
  shopCoins.textContent = totalCoins;
  charactersDiv.innerHTML = "";

  shopCharacters.forEach(ch => {
    const div = document.createElement("div");
    div.className = "character" + (currentCharacter === ch.color ? " selected" : "");
    div.textContent = `${ch.name} - ${ch.price} Coins`;
    if (ch.price > 0 && !localStorage.getItem("char_" + ch.color)) {
      div.classList.add("locked");
    }

    div.addEventListener("click", () => {
      if (ch.price === 0 || localStorage.getItem("char_" + ch.color)) {
        currentCharacter = ch.color;
        localStorage.setItem("character", currentCharacter);
        openShop();
      } else if (totalCoins >= ch.price) {
        totalCoins -= ch.price;
        localStorage.setItem("coins", totalCoins);
        localStorage.setItem("char_" + ch.color, "unlocked");
        currentCharacter = ch.color;
        localStorage.setItem("character", currentCharacter);
        openShop();
      }
    });

    charactersDiv.appendChild(div);
  });
}

shopBtn.addEventListener("click", openShop);
closeShop.addEventListener("click", () => {
  shopMenu.classList.add("hidden");
});

/* ========== SPAWNERS ========== */
setInterval(spawnObstacle, 1500);
setInterval(spawnJetpack, 10000);
setInterval(spawnCoin, 1200);

function spawnObstacle() {
  const lane = lanes[Math.floor(Math.random() * 3)];
  obstacles.push({ x: lane, y: -50 });
}

// Start game
gameLoop();
