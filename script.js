const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Game State
let frames = 0;
const DEGREE = Math.PI / 180;

// Audio Controller
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
const sounds = {
    flap: () => {
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(400, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(600, audioCtx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.1);
    },
    score: () => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.type = 'square';
        osc.frequency.setValueAtTime(1000, audioCtx.currentTime);
        gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.1);
    },
    hit: () => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(50, audioCtx.currentTime + 0.3);
        gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.3);
    }
};

// Game Variables
let currentBird = 'eagle';
let currentWorld = 'mountains';

const state = {
    current: 0,
    getReady: 0,
    game: 1,
    over: 2
};

// Drawing Functions
const birdSkins = {
    eagle: function(ctx) {
        // Body (Brown)
        ctx.fillStyle = "#8B4513";
        ctx.beginPath();
        ctx.ellipse(0, 5, 14, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = "#3e1e09";
        ctx.stroke();

        // Head (White)
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath();
        ctx.arc(4, -6, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Eye
        ctx.fillStyle = "#000";
        ctx.beginPath();
        ctx.arc(8, -8, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#FFF";
        ctx.beginPath();
        ctx.arc(9, -9, 1, 0, Math.PI * 2);
        ctx.fill();

        // Beak
        ctx.fillStyle = "#FFD700";
        ctx.beginPath();
        ctx.moveTo(12, -4);
        ctx.quadraticCurveTo(20, -2, 16, 6);
        ctx.lineTo(12, 2);
        ctx.fill();
        ctx.stroke();

        // Wing
        ctx.fillStyle = "#654321";
        ctx.beginPath();
        ctx.ellipse(-6, 6, 8, 5, -0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
    },
    owl: function(ctx) {
        // Body (Grey)
        ctx.fillStyle = "#708090";
        ctx.beginPath();
        ctx.ellipse(0, 2, 14, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = "#2F4F4F";
        ctx.stroke();

        // Belly (Light Grey)
        ctx.fillStyle = "#D3D3D3";
        ctx.beginPath();
        ctx.ellipse(0, 5, 10, 10, 0, 0, Math.PI * 2);
        ctx.fill();

        // Eyes (Big Yellow)
        ctx.fillStyle = "#FFD700";
        ctx.beginPath();
        ctx.arc(6, -6, 6, 0, Math.PI * 2);
        ctx.arc(-2, -6, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Pupils
        ctx.fillStyle = "#000";
        ctx.beginPath();
        ctx.arc(6, -6, 2, 0, Math.PI * 2);
        ctx.arc(-2, -6, 2, 0, Math.PI * 2);
        ctx.fill();

        // Beak
        ctx.fillStyle = "#FFA500";
        ctx.beginPath();
        ctx.moveTo(2, -2);
        ctx.lineTo(4, 4);
        ctx.lineTo(0, 4);
        ctx.fill();
        
        // Wing
        ctx.fillStyle = "#4A5A6A";
        ctx.beginPath();
        ctx.ellipse(-8, 4, 6, 10, 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
    },
    parrot: function(ctx) {
        // Body (Red)
        ctx.fillStyle = "#FF0000";
        ctx.beginPath();
        ctx.ellipse(0, 0, 14, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = "#8B0000";
        ctx.stroke();

        // Eye area (White)
        ctx.fillStyle = "#FFF";
        ctx.beginPath();
        ctx.arc(6, -6, 7, 0, Math.PI * 2);
        ctx.fill();

        // Eye
        ctx.fillStyle = "#000";
        ctx.beginPath();
        ctx.arc(7, -6, 2, 0, Math.PI * 2);
        ctx.fill();

        // Beak (Black)
        ctx.fillStyle = "#333";
        ctx.beginPath();
        ctx.moveTo(10, -4);
        ctx.quadraticCurveTo(18, 0, 12, 8);
        ctx.lineTo(10, 2);
        ctx.fill();
        ctx.stroke();

        // Wing (Blue/Green)
        ctx.fillStyle = "#0000FF";
        ctx.beginPath();
        ctx.ellipse(-6, 4, 10, 6, -0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#00FF00";
        ctx.beginPath();
        ctx.ellipse(-6, 2, 8, 4, -0.2, 0, Math.PI * 2);
        ctx.fill();
    }
};

// Controls
const startBtn = {
    x: 120,
    y: 263,
    w: 83,
    h: 29
};

// Game Objects
const bird = {
    animation: [
        {sX: 276, sY: 112},
        {sX: 276, sY: 139},
        {sX: 276, sY: 164},
        {sX: 276, sY: 139}
    ],
    x: 50,
    y: 150,
    w: 34,
    h: 26,
    radius: 12,
    frame: 0,
    gravity: 0.2,
    jump: 3.5,
    speed: 0,
    rotation: 0,
    
    draw: function() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        
        if (birdSkins[currentBird]) {
            birdSkins[currentBird](ctx);
        }

        ctx.restore();
    },
    
    flap: function() {
        this.speed = -this.jump;
        sounds.flap();
    },
    
    update: function() {
        // If the game state is get ready state, the bird must flap slowly
        if (state.current == state.getReady) {
            this.y = 150; // Reset position
            this.rotation = 0 * DEGREE;
        } else {
            this.speed += this.gravity;
            this.y += this.speed;
            
            if (this.y + this.h/2 >= canvas.height - fg.h) {
                this.y = canvas.height - fg.h - this.h/2;
                if (state.current == state.game) {
                    state.current = state.over;
                    sounds.hit();
                    showGameOver();
                }
            }
            
            // If the speed is greater than the jump means the bird is falling down
            if (this.speed >= this.jump) {
                this.rotation = 90 * DEGREE;
                this.frame = 1;
            } else {
                this.rotation = -25 * DEGREE;
            }
        }
    },
    reset: function() {
        this.speed = 0;
        this.rotation = 0;
        this.y = 150;
    }
};

const bg = {
    draw: function() {
        if (currentWorld === 'mountains') {
            // Gradient Sky
            let gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
            gradient.addColorStop(0, "#87CEEB"); // Sky Blue
            gradient.addColorStop(1, "#E0F7FA"); // Light Cyan
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            // Sun
            ctx.fillStyle = "#FFD700";
            ctx.beginPath();
            ctx.arc(canvas.width - 50, 50, 30, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "rgba(255, 215, 0, 0.3)";
            ctx.beginPath();
            ctx.arc(canvas.width - 50, 50, 45, 0, Math.PI * 2);
            ctx.fill();

            // Mountains
            ctx.fillStyle = "#8FBC8F"; // Dark Sea Green
            ctx.beginPath();
            ctx.moveTo(0, canvas.height - fg.h);
            ctx.lineTo(100, canvas.height - fg.h - 100);
            ctx.lineTo(200, canvas.height - fg.h);
            ctx.fill();
            
            ctx.fillStyle = "#2E8B57"; // Sea Green
            ctx.beginPath();
            ctx.moveTo(150, canvas.height - fg.h);
            ctx.lineTo(250, canvas.height - fg.h - 150);
            ctx.lineTo(350, canvas.height - fg.h);
            ctx.fill();

            // Clouds (Fluffy)
            ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
            this.drawCloud(50, 100, 1);
            this.drawCloud(200, 50, 0.8);
            this.drawCloud(150, 200, 0.6);
        } else if (currentWorld === 'plains') {
            // Blue Sky
            ctx.fillStyle = "#87CEFA";
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            // Many Clouds
            ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
            this.drawCloud(30, 50, 1.2);
            this.drawCloud(150, 80, 0.9);
            this.drawCloud(280, 40, 1.1);
            
            // Distant Hills
            ctx.fillStyle = "#90EE90";
            ctx.beginPath();
            ctx.ellipse(100, canvas.height - fg.h, 150, 50, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.ellipse(300, canvas.height - fg.h, 150, 60, 0, 0, Math.PI * 2);
            ctx.fill();
        } else if (currentWorld === 'underground') {
            // Dark Cave Background
            ctx.fillStyle = "#2F4F4F";
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            // Stalactites
            ctx.fillStyle = "#696969";
            ctx.beginPath();
            ctx.moveTo(50, 0);
            ctx.lineTo(70, 100);
            ctx.lineTo(90, 0);
            ctx.fill();
            
            ctx.beginPath();
            ctx.moveTo(200, 0);
            ctx.lineTo(230, 150);
            ctx.lineTo(260, 0);
            ctx.fill();
            
            // Background Rocks
            ctx.fillStyle = "#465a5a";
            ctx.beginPath();
            ctx.arc(50, 300, 40, 0, Math.PI * 2);
            ctx.arc(250, 100, 60, 0, Math.PI * 2);
            ctx.fill();
        }
    },
    
    drawCloud: function(x, y, scale) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(scale, scale);
        ctx.beginPath();
        ctx.arc(0, 0, 20, 0, Math.PI * 2);
        ctx.arc(25, -10, 25, 0, Math.PI * 2);
        ctx.arc(50, 0, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
};

const fg = {
    h: 112,
    x: 0,
    dx: 2,
    
    draw: function() {
        // Ground Body
        ctx.fillStyle = "#DEB887"; // Burlywood
        ctx.fillRect(0, canvas.height - this.h, canvas.width, this.h);
        
        // Grass Top
        ctx.fillStyle = "#32CD32"; // Lime Green
        ctx.fillRect(0, canvas.height - this.h, canvas.width, 20);
        
        // Grass Details
        ctx.strokeStyle = "#228B22"; // Forest Green
        ctx.lineWidth = 2;
        ctx.beginPath();
        for(let i=0; i<canvas.width; i+=15) {
            let offsetX = i - this.x % 15;
            ctx.moveTo(offsetX, canvas.height - this.h);
            ctx.lineTo(offsetX + 5, canvas.height - this.h + 10);
            ctx.lineTo(offsetX + 10, canvas.height - this.h);
        }
        ctx.stroke();

        // Border line
        ctx.beginPath();
        ctx.moveTo(0, canvas.height - this.h + 20);
        ctx.lineTo(canvas.width, canvas.height - this.h + 20);
        ctx.strokeStyle = "#8B4513";
        ctx.stroke();
    },
    
    update: function() {
        if (state.current == state.game) {
            this.x = (this.x + this.dx) % 15;
        }
    }
};

const pipes = {
    position: [],
    
    w: 52,
    h: 400,
    gap: 140, // Gap between pipes
    dx: 2,
    
    draw: function() {
        for (let i = 0; i < this.position.length; i++) {
            let p = this.position[i];
            let topY = p.y;
            let bottomY = p.y + this.h + this.gap;
            
            // Gradient for pipes
            let pipeGradient = ctx.createLinearGradient(p.x, 0, p.x + this.w, 0);
            pipeGradient.addColorStop(0, "#556B2F"); // Dark Olive Green
            pipeGradient.addColorStop(0.5, "#9ACD32"); // Yellow Green (Highlight)
            pipeGradient.addColorStop(1, "#556B2F"); // Dark Olive Green

            // Top Pipe
            ctx.fillStyle = pipeGradient;
            ctx.fillRect(p.x, topY, this.w, this.h);
            
            // Pipe Cap (Top)
            ctx.fillStyle = "#6B8E23"; // Olive Drab
            ctx.fillRect(p.x - 4, topY + this.h - 25, this.w + 8, 25);
            // Cap Highlight
            ctx.fillStyle = "rgba(255,255,255,0.2)";
            ctx.fillRect(p.x - 4, topY + this.h - 25, 5, 25);
            
            // Bottom Pipe
            ctx.fillStyle = pipeGradient;
            ctx.fillRect(p.x, bottomY, this.w, this.h);

            // Pipe Cap (Bottom)
            ctx.fillStyle = "#6B8E23";
            ctx.fillRect(p.x - 4, bottomY, this.w + 8, 25);
            // Cap Highlight
            ctx.fillStyle = "rgba(255,255,255,0.2)";
            ctx.fillRect(p.x - 4, bottomY, 5, 25);

            // Outline
            ctx.strokeStyle = "#2F4F4F";
            ctx.lineWidth = 2;
            ctx.strokeRect(p.x, topY, this.w, this.h);
            ctx.strokeRect(p.x - 4, topY + this.h - 25, this.w + 8, 25);
            ctx.strokeRect(p.x, bottomY, this.w, this.h);
            ctx.strokeRect(p.x - 4, bottomY, this.w + 8, 25);
        }
    },
    
    update: function() {
        if (state.current !== state.game) return;
        
        // Add new pipe
        if (frames % 100 == 0) {
            this.position.push({
                x: canvas.width,
                y: -150 * (Math.random() + 1)
            });
        }
        
        for (let i = 0; i < this.position.length; i++) {
            let p = this.position[i];
            
            let bottomPipeY = p.y + this.h + this.gap;
            
            // Collision Detection
            // Top pipe
            if (bird.x + bird.radius > p.x && 
                bird.x - bird.radius < p.x + this.w && 
                bird.y - bird.radius < p.y + this.h && 
                bird.y + bird.radius > p.y) {
                state.current = state.over;
                showGameOver();
            }
            // Bottom pipe
            if (bird.x + bird.radius > p.x && 
                bird.x - bird.radius < p.x + this.w && 
                bird.y + bird.radius > bottomPipeY && 
                bird.y - bird.radius < bottomPipeY + this.h) {
                state.current = state.over;
                showGameOver();
            }
            
            // Move pipes
            p.x -= this.dx;
            
            // Remove pipes that go off screen
            if (p.x + this.w <= 0) {
                this.position.shift();
                score.value += 1;
                sounds.score();
                score.best = Math.max(score.value, score.best);
                localStorage.setItem("flappy_best", score.best);
                document.getElementById('current-score').innerText = score.value;
                document.getElementById('score-display').innerText = score.value;
            }
        }
    },
    
    reset: function() {
        this.position = [];
    }
};

const score = {
    best: localStorage.getItem("flappy_best") || 0,
    value: 0,
    
    draw: function() {
        // Score is drawn in HTML overlay
    },
    
    reset: function() {
        this.value = 0;
        document.getElementById('score-display').innerText = 0;
    }
};

// UI Functions
const startScreen = document.getElementById('start-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const scoreDisplay = document.getElementById('score-display');
const restartBtn = document.getElementById('restart-btn');
const bestScoreEl = document.getElementById('best-score');
const currentScoreEl = document.getElementById('current-score');

function init() {
    state.current = state.getReady;
    startScreen.classList.add('active');
    gameOverScreen.classList.remove('active');
    scoreDisplay.style.display = 'none';
    bird.reset();
    pipes.reset();
    score.reset();
}

function startGame() {
    state.current = state.game;
    startScreen.classList.remove('active');
    scoreDisplay.style.display = 'block';
}

function showGameOver() {
    gameOverScreen.classList.add('active');
    scoreDisplay.style.display = 'none';
    currentScoreEl.innerText = score.value;
    bestScoreEl.innerText = score.best;
}

// Event Listeners
document.querySelectorAll('.select-btn').forEach(btn => {
    btn.addEventListener('click', function(e) {
        e.stopPropagation(); // Prevent game start
        const parent = this.parentElement;
        parent.querySelectorAll('.select-btn').forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        
        const val = this.getAttribute('data-val');
        if (parent.id === 'bird-select') {
            currentBird = val;
        } else if (parent.id === 'world-select') {
            currentWorld = val;
        }
    });
});

window.addEventListener('keydown', function(e) {
    if (e.code === 'Space') {
        e.preventDefault();
        if (state.current == state.getReady) {
            startGame();
            bird.flap();
        } else if (state.current == state.game) {
            bird.flap();
        }
    }
});

canvas.addEventListener('click', function(e) {
    if (state.current == state.getReady) {
        startGame();
        bird.flap();
    } else if (state.current == state.game) {
        bird.flap();
    }
});

restartBtn.addEventListener('click', function() {
    init();
});

// Game Loop
function loop() {
    bg.draw();
    pipes.draw();
    fg.draw();
    bird.draw();
    
    pipes.update();
    fg.update();
    bird.update();
    
    frames++;
    requestAnimationFrame(loop);
}

init();
loop();