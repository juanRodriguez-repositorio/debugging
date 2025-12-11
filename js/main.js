import { GameController } from "./gameController.js";

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const hud = document.getElementById("hud");
let game = new GameController(ctx);
const gameOverModal=document.getElementById("game-over");
const gameInitModal=document.getElementById("game-init");
const slots=document.getElementById("weapon-bar");
const resetButton=document.getElementById("reset-button");
const initButton=document.getElementById("init-button");
const recordPlayer=document.querySelector(".your-record");
const actualRating=document.querySelector(".your-rating")


let prevWidth = 1;   // ⚠️ NUNCA 0
let prevHeight = 1;  // ⚠️ NUNCA 0

resetButton.addEventListener("click",()=>{
  gameOverModal.style.display="none";
  game = new GameController(ctx);
  resizeCanvas();
  // ✅ DESPUÉS se coloca correctamente en el nodo inicial
  const startPos = game.graph.getNodePosition(game.player.currentNode);
  game.player.x = startPos.x;
  game.player.y = startPos.y;
  Array.from(slots.children).forEach(slot=>{
    slot.style.backgroundImage = `url("/assets/weapons/emptyGun.png")`;
    slot.style.setProperty("--ammo", 0);
    slot.style.setProperty("--ammoColor", "rgba(0,0,0,0.2)");
    slot.classList.remove("selected", "pulse");
  });
  gameLoop()
})
initButton.addEventListener("click",()=>{
  gameInitModal.style.display="none"
  initGame()
})

function initGame(){
  // ✅ PRIMERO se hace el resize
  resizeCanvas();

  // ✅ DESPUÉS se coloca correctamente en el nodo inicial
  const startPos = game.graph.getNodePosition(game.player.currentNode);
  game.player.x = startPos.x;
  game.player.y = startPos.y;

  gameLoop()
}

function resizeCanvas() {
  const newWidth = window.innerWidth;
  const newHeight = window.innerHeight - hud.offsetHeight;

  const oldWidth = prevWidth;
  const oldHeight = prevHeight;

  canvas.width = newWidth;
  canvas.height = newHeight;

  if (oldWidth > 1 && oldHeight > 1) {

    game.player.recalculatePosition(
      oldWidth,
      oldHeight,
      newWidth,
      newHeight
    );

    // ✅ RE-SINCRONIZAR CON EL GRAFO
    const closest = game.graph.getClosestNode(
      game.player.x,
      game.player.y
    );

    game.player.currentNode = closest;
    game.player.nextNode = null;
    game.player.t = 0;

    game.player.offsetX = 0;
    game.player.offsetY = 0;

    // ✅ RECALCULAR BICHOS
    game.enemies.forEach(enemy => {
      enemy.recalculatePosition();
    });
  }

  prevWidth = newWidth;
  prevHeight = newHeight;
}

window.addEventListener("resize", resizeCanvas);

function gameLoop() {
  if(game.getGameOver()) {
    gameOverModal.style.display="flex";
    actualRating.textContent=`tu puntaje fue: ${game.numberOfDeaths}`;
    let record=localStorage.getItem("highscore");
    if(!record || record<=game.numberOfDeaths){
      localStorage.setItem("highscore",game.numberOfDeaths)
      record=game.numberOfDeaths
    }
    recordPlayer.textContent=`tu récord es: ${localStorage.getItem("highscore")}`;
    return
  };
  game.update();
  game.draw();
  requestAnimationFrame(gameLoop);
}

