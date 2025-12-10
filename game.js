// game.js - Mineralia (restaurado y corregido)
// Asegúrate de mantener la estructura /assets/... igual a tu proyecto.

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;
const TILE = 40;

// UI refs
const startScreen = document.getElementById('startScreen');
const startBtn = document.getElementById('startBtn');
const usernameInput = document.getElementById('usernameInput');
const comicPanel = document.getElementById('comicPanel');
const comicTitle = document.getElementById('comicTitle');
const comicText = document.getElementById('comicText');
const endScreen = document.getElementById('endScreen');
const restartBtn = document.getElementById('restartBtn');

// HUD
const playerNameEl = document.getElementById('playerName');
const levelLabelEl = document.getElementById('levelLabel');
const healthLabelEl = document.getElementById('healthLabel');
const unlocksEl = document.getElementById('unlocksLabel');

// character buttons
document.querySelectorAll('.charBtn').forEach(b=> b.addEventListener('click', (ev)=>{
  const id = Number(ev.currentTarget.dataset.id);
  selectCharacter(id);
}));

// assets paths
const ASSETS = {
  logo: 'assets/logo.png',
  backgrounds: ['assets/backgrounds/bg1.png','assets/backgrounds/bg2.png','assets/backgrounds/bg3.png','assets/backgrounds/bg4.png','assets/backgrounds/bg5.png'],
  exitBg: 'assets/backgrounds/exit.png',
  sprites: {
    minero: 'assets/sprites/minero.png',
    ingeniero: 'assets/sprites/ingeniero.png',
    veterano: 'assets/sprites/veterano.png',
    quimico: 'assets/sprites/quimico.png'
  },
  monsters: {
    mole: 'assets/monsters/mole.png',
    bat: 'assets/monsters/bat.png',
    spider: 'assets/monsters/spider.png'
  },
  items: {
    oxygen: 'assets/items/oxygen.png'
  }
};

// cargar imágenes
const images = {};
let toLoad = 0;
function loadImage(key, src, cb){
  toLoad++;
  const img = new Image();
  img.onload = ()=>{ images[key]=img; if(--toLoad===0 && cb) cb(); };
  img.onerror = ()=>{ console.warn('No se cargó', src); images[key]=null; if(--toLoad===0 && cb) cb(); };
  img.src = src;
}
function preloadAll(cb){
  ASSETS.backgrounds.forEach((p,i)=> loadImage('bg'+(i+1), p, cb));
  loadImage('exitBg', ASSETS.exitBg, cb);
  loadImage('logo', ASSETS.logo, cb);
  Object.entries(ASSETS.sprites).forEach(([k,p])=> loadImage('player_'+k, p, cb));
  Object.entries(ASSETS.monsters).forEach(([k,p])=> loadImage('mon_'+k, p, cb));
  Object.entries(ASSETS.items).forEach(([k,p])=> loadImage('item_'+k, p, cb));
}

// niveles (mantuve tu estructura original y los hice un poco más retadores)
const LEVELS = [

/* ===================== NIVEL 1 ===================== */
{
 map:[
  "                                                                                              ",
  "                  xxxx                o               xxxx                o                 ",
  "             xxxx                xxxx                xxxx                                   ",
  "        xxxx                xxxx                xxxx                xxxx                     ",
  "   p    xxxx     o     xxxx                xxxx     o      xxxx               xxxx           ",
  "                xxxx                xxxx                xxxx                                 ",
  "                                                                                              ",
  "                                                                                              ",
  "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
 ],

 enemies:[
  {type:"mole",x:200},
  {type:"mole",x:450},
  {type:"mole",x:720},
  {type:"mole",x:1000}
 ]
},

/* ===================== NIVEL 2 ===================== */
{
 map:[
  "                                                                                              ",
  "            xxxx         o            xxxx              o             xxxx                  ",
  "        xxxx                          xxxx                            xxxx                   ",
  "                 xxxx          xxxx                  xxxx             xxxx                  ",
  "   p    xxxx     o       xxxx         xxxx       o       xxxx           xxxx                 ",
  "                xxxx                  xxxx                             xxxx                 ",
  "                                                                                              ",
  "                                                                                              ",
  "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
 ],

 enemies:[
  {type:"bat",x:300,y:80},
  {type:"bat",x:550,y:90},
  {type:"mole",x:800},
  {type:"mole",x:1050}
 ]
},

/* ===================== NIVEL 3 ===================== */
{
 map:[
  "                                                                                              ",
  "           xxxx        o          xxxx         xxxx        o          xxxx                  ",
  "      xxxx                xxxx           xxxx                xxxx                           ",
  "               xxxx               xxxx              xxxx           xxxx                     ",
  "   p   xxxx     o     xxxx                xxxx     o         xxxx            xxxx             ",
  "                xxxx               xxxx              xxxx           xxxx                     ",
  "                                                                                              ",
  "                                                                                              ",
  "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
 ],

 enemies:[
  {type:"spider",x:250},
  {type:"spider",x:430},
  {type:"bat",x:600,y:80},
  {type:"bat",x:780,y:80},
  {type:"mole",x:950}
 ]
},

/* ===================== NIVEL 4 ===================== */
{
 map:[
  "                                                                                              ",
  "          xxxx    o           xxxx          xxxx    o            xxxx                       ",
  "      xxxx               xxxx           xxxx              xxxx                               ",
  "              xxxx               xxxx               xxxx           xxxx                     ",
  "   p  xxxx   o     xxxx               xxxx     o          xxxx            xxxx                ",
  "                xxxx               xxxx              xxxx           xxxx                     ",
  "                                                                                              ",
  "                                                                                              ",
  "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
 ],

 enemies:[
  {type:"mole",x:200},
  {type:"spider",x:400},
  {type:"bat",x:570,y:90},
  {type:"bat",x:750,y:90},
  {type:"mole",x:950},
  {type:"mole",x:1150}
 ]
},

/* ===================== NIVEL 5 ===================== */
{
 map:[
  "                                                                                              ",
  "          xxxx         o           xxxx         xxxx    o            xxxx                   ",
  "      xxxx                 xxxx           xxxx                 xxxx                         ",
  "                xxxx                xxxx               xxxx           xxxx                  ",
  "   p  xxxx   o      xxxx                xxxx    o           xxxx          xxxx               ",
  "                xxxx                xxxx               xxxx           xxxx                  ",
  "                                                                                              ",
  "                                                                                              ",
  "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
 ],

 enemies:[
  {type:"spider",x:200},
  {type:"spider",x:360},
  {type:"mole",x:540},
  {type:"bat",x:670,y:90},
  {type:"bat",x:790,y:90},
  {type:"mole",x:940},
  {type:"mole",x:1100}
 ]
}

];


// estado
let curLevel = 0;
let map = LEVELS[curLevel].map.slice();
let enemies = [];
let oxygen = [];
let player = {
  x: 80, y: 0, w: 32, h: 40, vx:0, vy:0, speed:4.2, jump:-13, onGround:false, health:5
};
let keys = {};
let selectedChar = 0;
let unlocked = {0:true,1:false,2:false,3:false};
let playerName = "";

// input (protegiendo e.code)
window.addEventListener('keydown', e=>{
  const code = e.code || "";
  keys[code] = true;
  if(code.startsWith('Digit')) {
    const d = parseInt(e.key);
    if(!isNaN(d) && d>=1 && d<=4) selectCharacter(d-1);
  }
  if(code==='Enter') advanceComic();
});
window.addEventListener('keyup', e=>{ const code = e.code || ""; keys[code]=false; });

// utils
function tileAt(tx,ty){
  if(ty<0 || ty>=map.length) return ' ';
  if(tx<0 || tx>=map[0].length) return ' ';
  return map[ty][tx];
}
function isSolidXY(px,py){
  const tx = Math.floor(px/TILE), ty = Math.floor(py/TILE);
  return tileAt(tx,ty) === 'x';
}

// spawn level (buscar suelo desde abajo para colocar enemigos correctamente)
function spawnLevel(i){
  curLevel = i;
  const L = LEVELS[i];
  map = L.map.slice();
  enemies = [];
  oxygen = [];

  // spawn player 'p'
  for(let y=0;y<map.length;y++){
    const ix = map[y].indexOf('p');
    if(ix!==-1){
      player.x = ix*TILE;
      player.y = y*TILE - player.h;
      map[y] = map[y].substr(0,ix) + ' ' + map[y].substr(ix+1);
      break;
    }
  }

  // enemies: buscar primer 'x' desde abajo en la columna del enemy
  L.enemies.forEach(e=>{
    const tx = Math.max(0, Math.floor((e.x || 0)/TILE));
    let ty = map.length - 1;
    for(let r = map.length - 1; r >= 0; r--){
      if(map[r] && map[r][tx] === 'x'){ ty = r; break; }
    }
    const ey = (typeof e.y === 'number') ? e.y : (ty * TILE - 12);
    enemies.push({ type: e.type, x: e.x || 80, y: ey, vx: e.type==='mole'?1.0:0, hp:1 });
  });

  // oxygen: colocar pegado al piso (no flotando)
  for(let y=0;y<map.length;y++){
    for(let x=0;x<map[y].length;x++){
      if(map[y][x] === 'o') oxygen.push({ x: x*TILE + TILE/2, y: y*TILE + TILE - 6, taken:false});
    }
  }

  updateHUD();
}

// seleccionar personaje
function selectCharacter(id){
  if(!unlocked[id]) { alert('Personaje bloqueado'); return; }
  selectedChar = id;
  document.querySelectorAll('.charBtn').forEach(b=>{
    b.classList.toggle('active', Number(b.dataset.id)===id);
  });
}

// actualizar HUD
function updateHUD(){
  levelLabelEl.innerText = `Nivel ${curLevel+1} — ${LEVELS[curLevel].name}`;
  const hearts = Math.max(0, Math.min(5, player.health));
  healthLabelEl.innerHTML = 'Vida: ' + '♥'.repeat(hearts) + '<span style="color:rgba(255,255,255,0.12)">' + '♥'.repeat(5-hearts) + '</span>';
  unlocksEl.innerText = 'Personajes desbloqueados: ' + Object.keys(unlocked).filter(k=>unlocked[k]).map(k=>{
    if(k==0) return 'Minero';
    if(k==1) return 'Ingeniero';
    if(k==2) return 'Veterano';
    if(k==3) return 'Químico';
  }).join(', ');
}

// física del jugador con colisiones tile-based
function physics(){
  if(keys['ArrowRight']) player.vx = player.speed;
  else if(keys['ArrowLeft']) player.vx = -player.speed;
  else player.vx = 0;

  if(keys['Space'] && player.onGround){ player.vy = player.jump; player.onGround=false; }

  player.vy += 0.6; if(player.vy > 14) player.vy = 14;

  let nx = player.x + player.vx;
  let ny = player.y + player.vy;

  // colisión horizontal
  if(player.vx > 0){
    if(isSolidXY(nx + player.w, player.y + 6) || isSolidXY(nx + player.w, player.y + player.h - 1)){
      nx = Math.floor((nx + player.w)/TILE)*TILE - player.w - 1;
      player.vx = 0;
    }
  } else if(player.vx < 0){
    if(isSolidXY(nx, player.y + 6) || isSolidXY(nx, player.y + player.h - 1)){
      nx = Math.floor(nx/TILE)*TILE + TILE;
      player.vx = 0;
    }
  }

  // colisión vertical
  player.onGround = false;
  if(player.vy > 0){
    if(isSolidXY(player.x + 4, ny + player.h) || isSolidXY(player.x + player.w - 4, ny + player.h)){
      ny = Math.floor((ny + player.h)/TILE)*TILE - player.h - 1;
      player.vy = 0;
      player.onGround = true;
    }
  } else if(player.vy < 0){
    if(isSolidXY(player.x + 4, ny) || isSolidXY(player.x + player.w - 4, ny)){
      ny = Math.floor(ny/TILE)*TILE + TILE;
      player.vy = 0;
    }
  }

  player.x = nx; player.y = ny;

  // caída fuera del mundo -> volver al inicio
  if(player.y > H + 200) resetToStart();
}

// actualizar enemigos (mole se mantiene en suelo)
function updateEnemies(){
  for(const e of enemies){
    if(e.type === 'mole'){
      e.x += e.vx;
      // detectar "suelo adelante": columna de pies + dirección
      const footX = Math.floor((e.x + 16 + (e.vx > 0 ? 22 : -22)) / TILE);
      const footY = Math.floor((e.y + 24) / TILE);
      const hasGroundAhead = (map[footY+1] && map[footY+1][footX] === 'x') || (map[footY] && map[footY][footX] === 'x');
      if(!hasGroundAhead) e.vx *= -1;
      if(e.x < 8){ e.x = 8; e.vx *= -1; }
      if(e.x > map[0].length * TILE - 48){ e.x = map[0].length * TILE - 48; e.vx *= -1; }
      if(Math.abs(e.x - player.x) < 36 && Math.abs(e.y - player.y) < 30) damagePlayer(1);
    } else if(e.type === 'bat'){
      e.y += Math.sin(Date.now()*0.005 + e.x)*0.7;
      const dx = player.x - e.x;
      if(Math.abs(dx) < 180) e.x += dx * 0.005;
      if(Math.abs(e.x - player.x) < 36 && Math.abs(e.y - player.y) < 30) damagePlayer(1);
    } else if(e.type === 'spider'){
      if(e.y < H - 160) e.y += 0.8;
      if(Math.abs(e.x - player.x) < 40) e.x += (player.x > e.x ? 0.6 : -0.6);
      if(Math.abs(e.x - player.x) < 32 && Math.abs(e.y - player.y) < 28) damagePlayer(1);
    }
  }
}

// daño / invulnerabilidad
let invul = 0;
function damagePlayer(amount){
  if(invul > 0) return;
  player.health -= amount; invul = 50;
  updateHUD();
  if(player.health <= 0){
    player.health = 5;
    spawnLevel(curLevel);
    updateHUD();
  }
}

// recolección oxygen
function collectOxygen(){
  for(let i = oxygen.length - 1; i >= 0; i--){
    const o = oxygen[i];
    if(Math.hypot(player.x + player.w/2 - o.x, player.y + player.h/2 - o.y) < 28){
      player.health = Math.min(5, player.health + 2);
      oxygen.splice(i,1);
      updateHUD();
    }
  }
}

// draw
function draw(){
  // background
  const bgKey = 'bg'+(LEVELS[curLevel].bg || (curLevel+1));
  const bgImg = images[bgKey];
  if(bgImg) ctx.drawImage(bgImg, 0, 0, W, H);
  else { ctx.fillStyle = '#0b0b0f'; ctx.fillRect(0,0,W,H); }

  // cámara
  const camX = Math.max(0, Math.min(player.x - W/2 + player.w/2, map[0].length*TILE - W));
  ctx.save();
  ctx.translate(-camX, 0);

  // tiles
  for(let y=0;y<map.length;y++){
    for(let x=0;x<map[y].length;x++){
      const ch = map[y][x];
      const bx = x*TILE, by = y*TILE;
      if(ch === 'x'){
        ctx.fillStyle = '#3b2d24';
        ctx.fillRect(bx,by,TILE,TILE);
        ctx.fillStyle = 'rgba(255,255,255,0.03)';
        ctx.fillRect(bx+4,by+4,TILE-8,6);
      } else if(ch === 'g'){
        ctx.fillStyle = 'rgba(80,180,90,0.16)';
        ctx.fillRect(bx,by,TILE,TILE);
      }
    }
  }

  // oxygen
  for(const o of oxygen){
    const img = images['item_oxygen'];
    if(img) ctx.drawImage(img, o.x - 12, o.y - 16, 24, 32);
    else { ctx.fillStyle = '#66cfff'; ctx.beginPath(); ctx.arc(o.x, o.y, 10,0,Math.PI*2); ctx.fill(); }
  }

  // enemies
  for(const e of enemies){
    const ex = e.x, ey = e.y;
    const key = e.type === 'mole' ? 'mon_mole' : (e.type==='bat' ? 'mon_bat' : 'mon_spider');
    const img = images[key];
    if(img) ctx.drawImage(img, ex - 16, ey - 24, 64, 48);
    else { ctx.fillStyle = '#7b5a3a'; ctx.fillRect(ex, ey, 18, 14); }
  }

  // player sprite
  const charKeys = ['minero','ingeniero','veterano','quimico'];
  const pkey = 'player_'+charKeys[selectedChar];
  const pimg = images[pkey];
  if(pimg) ctx.drawImage(pimg, player.x, player.y - 2, player.w+4, player.h+4);
  else { ctx.fillStyle = '#66aaff'; ctx.fillRect(player.x, player.y, player.w, player.h); }

  // light halo
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = 'rgba(255,220,140,0.08)';
  ctx.beginPath();
  ctx.arc(player.x + player.w/2, player.y + 12, 120, 0, Math.PI*2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';

  ctx.restore();
}

// check level end (right side)
function checkLevelEnd(){
  const rightBound = map[0].length * TILE;
  if(player.x > rightBound - 120){
    nextLevel();
  }
}

function nextLevel(){
  if(curLevel < LEVELS.length - 1){
    curLevel++;
    spawnLevel(curLevel);
    if(curLevel === 1) unlocked[3] = true;
    if(curLevel === 2) unlocked[1] = true;
    if(curLevel === 3) unlocked[2] = true;
    updateHUD();
  } else {
    endScreen.classList.remove('hidden');
  }
}

function showEndScene(){ endScreen.classList.remove('hidden'); }

function resetToStart(){
  startScreen.style.display = 'block';
  endScreen.classList.add('hidden');
  curLevel = 0;
  spawnLevel(curLevel);
  player.health = 5;
  updateHUD();
}

// comic
function showComic(title, text){
  comicTitle.textContent = title;
  comicText.textContent = text;
  comicPanel.style.display = 'block';
}
function hideComic(){ comicPanel.style.display = 'none'; }
function advanceComic(){ hideComic(); }

// loop
function mainLoop(){
  physics();
  collectOxygen();
  updateEnemies();
  draw();
  checkLevelEnd();
  if(invul>0) invul--;
  requestAnimationFrame(mainLoop);
}

// restart button
restartBtn.addEventListener('click', ()=>{ resetToStart(); });

// preload and start screen
preloadAll(()=> {
  startScreen.style.display = 'block';
});

// start button
startBtn.addEventListener('click', ()=>{
  playerName = usernameInput.value.trim() || 'Minero';
  playerNameEl.innerText = `Jugador: ${playerName}`;
  startScreen.style.display = 'none';
  unlocked[0] = true;
  selectCharacter(0);
  spawnLevel(0);
  requestAnimationFrame(mainLoop);
});
