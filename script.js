const zombie = document.getElementById('zombie');
const gameContainer = document.getElementById('game-container');
const scoreDisplay = document.getElementById('score');
const startScreen = document.getElementById('start-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const finalScoreDisplay = document.getElementById('final-score');
const restartButton = document.getElementById('restart-button');
const shareButton = document.getElementById('share-button');
const ground = document.getElementById('ground');

let isJumping = false;
let isGameOver = false;
let score = 0;
let gameSpeed = 3;
let obstacleInterval;
let gameLoop;
let groundPosition = 0;
let zombieAnimationInterval;
let frame = 0;

const zombieWalkFrames = ['assets/zombie_walk1.png', 'assets/zombie_walk2.png'];
const zombieJumpFrame = 'assets/zombie_jump.png';
const fenceImage = 'assets/fence.png';

function startGame() {
    isGameOver = false;
    isJumping = false;
    score = 0;
    gameSpeed = 3;
    scoreDisplay.textContent = 'Skor: 0';
    startScreen.classList.add('hidden');
    gameOverScreen.classList.add('hidden');

    zombie.style.bottom = '50px';
    zombie.src = zombieWalkFrames[0];

    const existingObstacles = document.querySelectorAll('.obstacle');
    existingObstacles.forEach(obs => obs.remove());

    groundPosition = 0;
    animateGround();

    startZombieAnimation();

    gameLoop = setInterval(gameAdvance, 20);

    obstacleInterval = setInterval(spawnObstacle, 1500);
}

function jump() {
    if (isJumping || isGameOver) return;

    isJumping = true;
    clearInterval(zombieAnimationInterval);
    zombie.src = zombieJumpFrame;

    let jumpHeight = 0;
    let jumpSpeed = 8;

    const jumpUp = setInterval(() => {
        if (jumpHeight >= 100) {
            clearInterval(jumpUp);
            const fallDown = setInterval(() => {
                if (jumpHeight <= 0) {
                    clearInterval(fallDown);
                    isJumping = false;
                    startZombieAnimation();
                }
                jumpHeight -= jumpSpeed;
                zombie.style.bottom = (50 + jumpHeight) + 'px';
            }, 20);
        }
        jumpHeight += jumpSpeed;
        zombie.style.bottom = (50 + jumpHeight) + 'px';
    }, 20);
}

function spawnObstacle() {
    if (isGameOver) return;

    const obstacle = document.createElement('div');
    obstacle.classList.add('obstacle');
    gameContainer.appendChild(obstacle);

    let obstaclePosition = gameContainer.offsetWidth;
    obstacle.style.right = -obstacle.offsetWidth + 'px';

    const moveObstacle = setInterval(() => {
        if (isGameOver) {
            clearInterval(moveObstacle);
            obstacle.remove();
            return;
        }

        obstaclePosition -= gameSpeed;
        obstacle.style.right = obstaclePosition + 'px';

        const zombieRect = zombie.getBoundingClientRect();
        const obstacleRect = obstacle.getBoundingClientRect();

        if (
            zombieRect.right > obstacleRect.left &&
            zombieRect.left < obstacleRect.right &&
            zombieRect.bottom > obstacleRect.top &&
            zombie.style.bottom === '50px'
        ) {
            if (!isJumping) {
                gameOver();
                clearInterval(moveObstacle);
            }
        }
        
        if (obstaclePosition + obstacle.offsetWidth < 0) {
            clearInterval(moveObstacle);
            obstacle.remove();
            score++;
            scoreDisplay.textContent = 'Skor: ' + score;
            if (score % 10 === 0) {
                gameSpeed += 0.5;
            }
        }
    }, 20);
}

function gameOver() {
    isGameOver = true;
    clearInterval(gameLoop);
    clearInterval(obstacleInterval);
    clearInterval(zombieAnimationInterval);

    finalScoreDisplay.textContent = 'Skor Akhir: ' + score;
    gameOverScreen.classList.remove('hidden');
    const obstacles = document.querySelectorAll('.obstacle');
    obstacles.forEach(obs => {});
}

function animateGround() {
    function moveGround() {
        if (isGameOver) return;
        groundPosition -= gameSpeed;
        if (groundPosition <= -ground.offsetWidth / 2) {
            groundPosition = 0;
        }
        ground.style.transform = `translateX(${groundPosition}px)`;
        requestAnimationFrame(moveGround);
    }
    requestAnimationFrame(moveGround);
}

function startZombieAnimation() {
    zombieAnimationInterval = setInterval(() => {
        if (!isJumping && !isGameOver) {
            frame = (frame + 1) % zombieWalkFrames.length;
            zombie.src = zombieWalkFrames[frame];
        }
    }, 150);
}

function gameAdvance() {}

document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        if (startScreen.classList.contains('hidden')) {
            jump();
        } else {
            startGame();
        }
    }
});

restartButton.addEventListener('click', () => {
    startGame();
});

shareButton.addEventListener('click', () => {
    shareScoreToFarcaster();
});

function shareScoreToFarcaster() {
    const text = encodeURIComponent(`Aku berhasil skor ${score} di Farcaster Zombie Jump! Bisakah kamu mengalahkanku? #FarcasterGame #ZombieJump`);
    const farcasterShareUrl = `https://warpcast.com/~/compose?text=${text}`;
    window.open(farcasterShareUrl, '_blank');
}

startScreen.classList.remove('hidden');