let song;
let amp;
let movingLines = [];
const visualizerColors = ['#1168D9', '#B3CFF2', '#5FB2D4', '#8DC011', '#B687B4'];
const songs = {};
const songFiles = {
  ipodTouch: 'Ninajirachi - iPod Touch (SPOTISAVER).mp3',
  csirac: 'Ninajirachi - CSIRAC (SPOTISAVER).mp3',
  fmycomputer: 'Ninajirachi - Fuck My Computer (SPOTISAVER).mp3'
};

function preload() {
  for (const [name, file] of Object.entries(songFiles)) {
    songs[name] = loadSound(
      file,
      () => {},
      (error) => console.error(`Could not load "${file}"`, error)
    );
  }
  song = songs.csirac;
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  colorMode(RGB, 255, 255, 255, 1);
  noStroke();
  amp = new p5.Amplitude();

  for (let i = 0; i < 40; i++) {
    movingLines.push({
      x: random(width),
      y: random(height),
      vx: random(-1.5, 1.5),
      vy: random(-1.5, 1.5),
      length: random(20, 100),
      angle: random(TWO_PI),
      rotation: random(-0.02, 0.02),
      color: random(visualizerColors)
    });
  }
}

function draw() {
  const context = drawingContext;
  context.save();
  context.globalCompositeOperation = 'destination-out';
  background(0, 0, 0, 0.1);
  context.restore();

  drawMovingLines();

  if (song.isPlaying()) {
    let level = amp.getLevel();
    let count = floor(map(level, 0, 0.4, 1, 12, true));

    for (let i = 0; i < count; i++) {
      fill(random(visualizerColors));
      circle(random(width), random(height), random(10, 40 + level * 300));
    }
  } else {
    fill(255);
    textAlign(CENTER, CENTER);
    textSize(24);
    text('Click to play', width / 2, height / 2);
  }
}

function drawMovingLines() {
  for (const movingLine of movingLines) {
    movingLine.x += movingLine.vx;
    movingLine.y += movingLine.vy;
    movingLine.angle += movingLine.rotation;

    if (movingLine.x < 0) movingLine.x = width;
    if (movingLine.x > width) movingLine.x = 0;
    if (movingLine.y < 0) movingLine.y = height;
    if (movingLine.y > height) movingLine.y = 0;
  }

  for (let i = 0; i < movingLines.length; i++) {
    for (let j = i + 1; j < movingLines.length; j++) {
      bounceLines(movingLines[i], movingLines[j]);
    }
  }

  for (const movingLine of movingLines) {
    const halfLength = movingLine.length / 2;
    const dx = cos(movingLine.angle) * halfLength;
    const dy = sin(movingLine.angle) * halfLength;
    const context = drawingContext;
    context.save();
    context.lineCap = 'round';
    context.shadowColor = movingLine.color;
    context.shadowBlur = 18;
    stroke(movingLine.color);
    strokeWeight(8);
    line(movingLine.x - dx, movingLine.y - dy, movingLine.x + dx, movingLine.y + dy);
    context.shadowBlur = 0;
    strokeWeight(3);
    line(movingLine.x - dx, movingLine.y - dy, movingLine.x + dx, movingLine.y + dy);
    context.restore();
  }
  strokeWeight(1);
  noStroke();
}

function bounceLines(first, second) {
  const dx = second.x - first.x;
  const dy = second.y - first.y;
  const distance = Math.hypot(dx, dy);
  const minDistance = (first.length + second.length) / 4;

  if (distance >= minDistance) return;

  const safeDistance = distance || 1;
  const nx = distance ? dx / safeDistance : 1;
  const ny = distance ? dy / safeDistance : 0;
  const overlap = minDistance - distance;

  first.x -= nx * overlap / 2;
  first.y -= ny * overlap / 2;
  second.x += nx * overlap / 2;
  second.y += ny * overlap / 2;

  const relativeVelocity = (second.vx - first.vx) * nx + (second.vy - first.vy) * ny;
  if (relativeVelocity >= 0) return;

  first.vx += relativeVelocity * nx;
  first.vy += relativeVelocity * ny;
  second.vx -= relativeVelocity * nx;
  second.vy -= relativeVelocity * ny;
}

function selectSong(name) {
  const selectedSong = songs[name];
  if (!selectedSong) {
    throw new Error(`Unknown song: ${name}`);
  }

  userStartAudio();
  if (song.isPlaying()) song.stop();
  song = selectedSong;
  song.loop();
}

function mousePressed(event) {
  if (event.target.closest('.dropdown')) return;

  userStartAudio(); // browsers require a user gesture before audio
  if (song.isPlaying()) {
    song.pause();
  } else {
    song.loop();
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}