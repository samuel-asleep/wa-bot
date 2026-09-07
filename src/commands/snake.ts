import type { WASocket } from '../client.js'
import type { proto } from '@whiskeysockets/baileys'
import { sendHtml } from '../lib/botHtml.js'

const SNAKE_HTML = `<style>
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none;touch-action:none}
html,body{margin:0;padding:0;width:100%;background:transparent;font-family:Arial,sans-serif;color:#fff;overflow:hidden}
.wrap{width:100%;max-width:420px;margin:0 auto;padding:8px}
.card{border-radius:22px;background:linear-gradient(180deg,#0f1f0f,#051005);border:1px solid rgba(100,255,100,.15);box-shadow:0 16px 48px rgba(0,0,0,.6),inset 0 1px rgba(255,255,255,.06);overflow:hidden}
.header{display:flex;align-items:center;justify-content:space-between;padding:12px 16px;border-bottom:1px solid rgba(255,255,255,.07)}
.logo{width:38px;height:38px;border-radius:12px;background:linear-gradient(135deg,#22c55e,#15803d);display:flex;align-items:center;justify-content:center;font-size:20px;box-shadow:0 4px 14px rgba(34,197,94,.4)}
.brand{display:flex;align-items:center;gap:10px}
.brand-text{font-size:17px;font-weight:800;letter-spacing:.5px}
.score-box{text-align:right}
.score-label{font-size:8px;letter-spacing:2px;color:#4ade80;opacity:.7}
.score-val{font-size:20px;font-weight:900;color:#4ade80;text-shadow:0 0 12px rgba(74,222,128,.5)}
.canvas-wrap{padding:10px;display:flex;justify-content:center}
canvas{border-radius:12px;display:block;image-rendering:pixelated}
.controls{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;padding:0 10px 10px}
.ctrl-row{grid-column:1/-1;display:flex;justify-content:center}
.btn{height:48px;border:0;border-radius:12px;background:rgba(255,255,255,.07);color:#fff;font-size:22px;display:flex;align-items:center;justify-content:center;border:1px solid rgba(255,255,255,.1);width:100%}
.btn:active{background:rgba(34,197,94,.25);border-color:#22c55e}
.btn-side{width:64px}
.status{text-align:center;padding:6px 0 12px;font-size:11px;letter-spacing:1px;color:#4ade80;opacity:.8;min-height:20px}
</style>
<div class="wrap"><div class="card">
  <div class="header">
    <div class="brand">
      <div class="logo">🐍</div>
      <div class="brand-text">SNAKE</div>
    </div>
    <div class="score-box">
      <div class="score-label">SCORE</div>
      <div class="score-val" id="score">0</div>
    </div>
  </div>
  <div class="canvas-wrap"><canvas id="c" width="300" height="300"></canvas></div>
  <div class="status" id="status">TAP TO START</div>
  <div class="controls">
    <div class="ctrl-row"><button class="btn" id="bU">▲</button></div>
    <button class="btn btn-side" id="bL">◀</button>
    <button class="btn" id="bD">▼</button>
    <button class="btn btn-side" id="bR">▶</button>
  </div>
</div></div>
<script>(function(){
var C=document.getElementById('c'),ctx=C.getContext('2d'),scoreEl=document.getElementById('score'),statusEl=document.getElementById('status');
var W=20,H=20,SZ=15,GAP=1,SPEEDS=[150,120,90,70];
var snake,dir,nextDir,food,score,running,loop,level;

function init(){
  snake=[{x:10,y:10},{x:9,y:10},{x:8,y:10}];
  dir={x:1,y:0};nextDir={x:1,y:0};
  score=0;level=0;running=false;
  scoreEl.textContent='0';
  spawnFood();draw();
  statusEl.textContent='TAP TO START';
}

function spawnFood(){
  var free=[];
  for(var x=0;x<W;x++)for(var y=0;y<H;y++){
    if(!snake.some(function(s){return s.x===x&&s.y===y}))free.push({x:x,y:y});
  }
  food=free[Math.floor(Math.random()*free.length)];
}

function start(){
  if(running)return;
  running=true;statusEl.textContent='';
  loop=setInterval(tick,SPEEDS[level]);
}

function tick(){
  dir=nextDir;
  var head={x:(snake[0].x+dir.x+W)%W,y:(snake[0].y+dir.y+H)%H};
  if(snake.some(function(s){return s.x===head.x&&s.y===head.y})){
    clearInterval(loop);running=false;
    statusEl.textContent='GAME OVER — TAP TO RESTART';
    init();return;
  }
  snake.unshift(head);
  if(head.x===food.x&&head.y===food.y){
    score+=10;scoreEl.textContent=score;
    level=Math.min(3,Math.floor(score/50));
    clearInterval(loop);loop=setInterval(tick,SPEEDS[level]);
    spawnFood();
  }else{snake.pop();}
  draw();
}

function draw(){
  ctx.fillStyle='#051005';ctx.fillRect(0,0,C.width,C.height);
  // grid dots
  ctx.fillStyle='rgba(34,197,94,.08)';
  for(var x=0;x<W;x++)for(var y=0;y<H;y++){
    ctx.fillRect(x*(SZ+GAP)+7,y*(SZ+GAP)+7,2,2);
  }
  // food
  ctx.fillStyle='#f97316';
  ctx.shadowColor='#f97316';ctx.shadowBlur=8;
  ctx.beginPath();
  ctx.arc(food.x*(SZ+GAP)+SZ/2+1,food.y*(SZ+GAP)+SZ/2+1,SZ/2,0,Math.PI*2);
  ctx.fill();
  ctx.shadowBlur=0;
  // snake
  snake.forEach(function(s,i){
    var t=i/snake.length;
    ctx.fillStyle='rgba('+Math.round(34+t*20)+','+Math.round(197-t*80)+','+Math.round(94-t*30)+',1)';
    ctx.shadowColor='#22c55e';ctx.shadowBlur=i===0?10:0;
    var r=i===0?5:3;
    roundRect(ctx,s.x*(SZ+GAP)+1,s.y*(SZ+GAP)+1,SZ-1,SZ-1,r);
    ctx.shadowBlur=0;
  });
}

function roundRect(ctx,x,y,w,h,r){
  ctx.beginPath();
  ctx.moveTo(x+r,y);ctx.lineTo(x+w-r,y);ctx.quadraticCurveTo(x+w,y,x+w,y+r);
  ctx.lineTo(x+w,y+h-r);ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
  ctx.lineTo(x+r,y+h);ctx.quadraticCurveTo(x,y+h,x,y+h-r);
  ctx.lineTo(x,y+r);ctx.quadraticCurveTo(x,y,x+r,y);
  ctx.closePath();ctx.fill();
}

function setDir(dx,dy){
  if(dx===1&&dir.x===-1)return;if(dx===-1&&dir.x===1)return;
  if(dy===1&&dir.y===-1)return;if(dy===-1&&dir.y===1)return;
  nextDir={x:dx,y:dy};
  if(!running)start();
}

document.getElementById('bU').addEventListener('pointerdown',function(e){e.preventDefault();setDir(0,-1)});
document.getElementById('bD').addEventListener('pointerdown',function(e){e.preventDefault();setDir(0,1)});
document.getElementById('bL').addEventListener('pointerdown',function(e){e.preventDefault();setDir(-1,0)});
document.getElementById('bR').addEventListener('pointerdown',function(e){e.preventDefault();setDir(1,0)});

// swipe support
var tx,ty;
C.addEventListener('touchstart',function(e){tx=e.touches[0].clientX;ty=e.touches[0].clientY},{passive:true});
C.addEventListener('touchend',function(e){
  var dx=e.changedTouches[0].clientX-tx,dy=e.changedTouches[0].clientY-ty;
  if(Math.abs(dx)>Math.abs(dy)){setDir(dx>0?1:-1,0);}else{setDir(0,dy>0?1:-1);}
});

init();
})();</script>`

export async function snakeCommand(sock: WASocket, key: proto.IMessageKey) {
  await sendHtml(sock, key, SNAKE_HTML, '🐍 SNAKE')
}
