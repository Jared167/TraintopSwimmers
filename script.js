const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const restartBtn = document.getElementById("restartBtn");

let gameOver = false;
let score = 0;

// Explosion particles
let particles = [];

// Lanes (3 positions)
const lanes = [100, 200, 300];

// Player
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
const cop = {
  x: lanes[1],
  y: 550,
  size: 40
};

// Obstacles (trains)
let obstacles = [];
let baseSpeed = 4;
let speed = baseSpeed;

// Jetpack power-ups
let jetpacks = [];

/* ========== DRAW FUNCTIONS ========== */

// Draw pixel person (player & cop)
function drawPerson(x, y, color) {
  // Head
  ctx.fillStyle = "#f2c27b";
  ctx.fillRect(x - 10, y - 40, 20, 20);
  // Body
  ctx.fillStyle = color;
  ctx.fillRect(x - 12, y - 20, 24, 30);
  // Legs
  ctx.fillStyle = "black";
  ctx.fillRect(x - 12, y + 10, 10, 15);
  ctx.fillRect(x + 2, y + 10, 10, 15);
}

// Player with jetpack
function drawPlayer() {
  drawPerson(player.x, player.y, player.jetpacking ? "gold" : "blue");

  if (player.jetpacking) {
    ctx.fillStyle = "orange";
    ctx.fillRect(player.x - 14, player.y, 6, 15);
    ctx.fillRect(player.x + 8, player.y, 6, 15);
  }
}

// Draw trains
function drawObstacles() {
  obstacles.forEach(o => {
    ctx.fillStyle = "#b22222"; // train body
    ctx.fillRect(o.x - 40, o.y - 25, 80, 50);

    ctx.fillStyle = "#444"; // windows
    ctx.fillRect(o.x - 30, o.y - 20, 20, 15);
    ctx.fillRect(o.x + 10, o.y - 20, 20, 15);
  });
}

// Draw cop
function drawCop() {
  drawPerson(cop.x, cop.y, "green");
}

// Draw jetpack power-ups
function drawJetpacks() {
  ctx.fillStyle = "yellow";
  jetpacks.forEach(j => {
    ctx.fillRect(j.x - 15, j.y - 15, 30, 30);
    ctx.fillStyle = "orange";
    ctx.fillRect(j.x - 10, j.y, 20, 10);
  });
}

/* ========== GAME LOGIC ========== */

function updateObstacles() {
  obstacles.forEach(o => o.y += speed);
  obstacles = obstacles.filter(o => o.y < canvas.height + 50);

  if (!player.jetpacking) {
    obstacles.forEach(o => {
      if (
        Math.abs(player.x - o.x) < 40 &&
        Math.abs(player.y - o.y) < 40
      ) {
        triggerExplosion(player.x, player.y);
        gameOver = true;
        restartBtn.style.display = "block";
      }
    });
  }
}

// Explosion logic
function triggerExplosion(x, y) {
  particles = [];
  for (let i = 0; i < 30; i++) {
    particles.push({
      x: x,
      y: y,
      dx: (Math.random() - 0.5) * 8,
      dy: (Math.random() - 0.5) * 8,
      size: Math.random() * 10 + 5,
      color: Math.random() > 0.5 ? "orange" : "red",
      life: 60
    });
  }
}

function drawExplosion() {
  particles.forEach(p => {
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
  });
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

// Jetpack logic
function spawnJetpack() {
  const lane = lanes[Math.floor(Math.random() * 3)];
  jetpacks.push({ x: lane, y: -50 });
}

function updateJetpacks() {
  jetpacks.forEach(j => j.y += speed);
  jetpacks = jetpacks.filter(j => j.y < canvas.height + 50);

  jetpacks.forEach(j => {
    if (
      Math.abs(player.x - j.x) < 40 &&
      Math.abs(player.y - j.y) < 40
    ) {
      player.jetpacking = true;
      player.jetpackTime = 300; // frames (~5 sec)
      jetpacks = jetpacks.filter(jp => jp !== j);
    }
  });

  if (player.jetpacking) {
    speed = baseSpeed * 2; // trains go faster
    player.jetpackTime--;
    player.y = 350; // fly higher
    if (player.jetpackTime <= 0) {
      player.jetpacking = false;
      player.y = 500;
      speed = baseSpeed;
    }
  }
}

// Jump logic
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

// Police follows player
function updateCop() {
  cop.x += (player.x - cop.x) * 0.1; // slowly follow
}

/* ========== GAME LOOP ========== */

function gameLoop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (!gameOver) {
    drawPlayer();
    drawCop();
    drawObstacles();
    drawJetpacks();

    updateObstacles();
    updateJetpacks();
    updateJump();
    updateCop();

    score++;
    scoreEl.textContent = "Score: " + score;
    requestAnimationFrame(gameLoop);
  } else {
    drawExplosion();
    updateExplosion();

    if (particles.length > 0) {
      requestAnimationFrame(gameLoop);
    } else {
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
    player.lane--;
    player.x = lanes[player.lane];
  }
  if (e.key === "ArrowRight" && player.lane < 2) {
    player.lane++;
    player.x = lanes[player.lane];
  }
  if (e.key === "ArrowUp" && !player.jumping && !player.jetpacking) {
    player.jumping = true;
    player.dy = -15;
  }
});

/* ========== RESTART ========== */
restartBtn.addEventListener("click", () => {
  gameOver = false;
  score = 0;
  obstacles = [];
  jetpacks = [];
  particles = [];
  player.lane = 1;
  player.x = lanes[1];
  player.y = 500;
  player.jetpacking = false;
  speed = baseSpeed;
  restartBtn.style.display = "none";
  requestAnimationFrame(gameLoop);
});

/* ========== SPAWNERS ========== */
setInterval(spawnObstacle, 1500);
setInterval(spawnJetpack, 10000);

function spawnObstacle() {
  const lane = lanes[Math.floor(Math.random() * 3)];
  obstacles.push({ x: lane, y: -50 });
}

// Start game
gameLoop();
