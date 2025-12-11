import { Bullet } from "./bullet.js";

export class Player {
  constructor(startNode, graph,controller) {
    this.graph = graph;

    this.currentNode = startNode; // nodo de referencia (origen del tramo)
    this.t = 0;                   // progreso: 0 (en current) → 1 (en next)
    this.x = 0;
    this.y = 0;
    this.offsetX = 0;
    this.offsetY = 0;
    this.maxOffset = 28; // qué tanto se puede mover dentro del camino
    this.freeSpeed = 2.5; // velocidad lateral dentro de la trinchera
    // en constructor de Player
    this.lastNodePassed = this.currentNode; // nodo más reciente por el que pasó
    this._isInsideNode = false;    

    this.speed = 0.015;  // cuánto avanza t por frame cuando velocity=1

    this.life = 100;
    this.maxLife = 100;
    this.visualLife = 100;
    this.heartSize = 20; // cada corazón vale 20 de vida
    this.initHearts();
    this.direction = "down"; // up, down, left, right
    this.lastNodePassed = this.currentNode;
    this.controller=controller;
  
    this.images = {
      up: new Image(),
      down: new Image(),
      left: new Image(),
      right: new Image()
    };

    this.images.up.src = "assets/player/up.png";
    this.images.down.src = "assets/player/down.png";
    this.images.left.src = "assets/player/left.png";
    this.images.right.src = "assets/player/right.png";
    this.radius=20
    this.currentWeapon=null
  }
  initHearts() {
    this.lifeBar = document.getElementById("life-bar");
    this.lifeBar.innerHTML = "";

    this.totalHearts = Math.ceil(this.maxLife / this.heartSize);

    this.hearts = [];

    for (let i = 0; i < this.totalHearts; i++) {
      const heart = document.createElement("div");
      heart.className = "heart";
      this.lifeBar.appendChild(heart);
      this.hearts.push(heart);
    }
  }
  takeDamage(amount) {
    this.life -= amount;
    if (this.life < 0) this.life = 0;
  }
  syncLifeSmooth() {
    const speed = 0.4;

    if (this.visualLife > this.life) {
      this.visualLife -= speed;
      if (this.visualLife < this.life) {
        this.visualLife = this.life;
      }
    }

    const fullHearts = Math.floor(this.visualLife / this.heartSize);
    const remainder = (this.visualLife % this.heartSize) / this.heartSize;

    this.hearts.forEach((heart, i) => {
      if (i < fullHearts) {
        heart.style.transform = "scale(1)";
      } else if (i === fullHearts) {
        heart.style.transform = `scale(${remainder})`;
      } else {
        heart.style.transform = "scale(0)";
      }
    });
    if(this.visualLife==0){
      this.controller.gameOver()
    }
  }

  stop() {
    this.direction = 0;
  }
  shoot(bullets,controller) {
  if ( !this.currentWeapon || this.currentWeapon.ammo <= 0 || this.currentWeapon.interval>0) return;
  
  this.currentWeapon.interval=this.currentWeapon.initialInterval
  let dirX = 0;
  let dirY = 0;

  if (this.direction === "up") dirY = -1;
  if (this.direction === "down") dirY = 1;
  if (this.direction === "left") dirX = -1;
  if (this.direction === "right") dirX = 1;

  const bulletX = this.x + this.offsetX;
  const bulletY = this.y + this.offsetY;

  bullets.push(new Bullet(
    this.graph,
    bulletX,
    bulletY,
    dirX*this.currentWeapon.dx,
    dirY*this.currentWeapon.dy,
    this.currentWeapon.damage,
    this.currentWeapon.range,
    this.currentWeapon.color,
    this.currentWeapon.radius,
  ));
  this.currentWeapon.sound.cloneNode(true).play()

  this.currentWeapon.ammo--;
  const index =controller.arrayOfGuns.indexOf(this.currentWeapon);
  controller.updateAmmoUI(index);
}
getNodeHitRadius() {
  const w = this.graph.canvas.width;
  const h = this.graph.canvas.height;
  // 3.5% del menor lado, con mínimo 20px y máximo 80px
  const r = Math.round(Math.min(w, h) * 0.035);
  return Math.max(20, Math.min(r, 80));
}
  update() {
 // ✅✅✅ 2. DETECCIÓN DE NODOS (CORREGIDA) ✅✅✅

let foundNode = null;

for (const nodeId in this.graph.nodes) {
  const p = this.graph.getNodePosition(nodeId);
  const px = this.x + this.offsetX;
  const py = this.y + this.offsetY;

  const hitX = Math.abs(px - p.x) <= 50;
  const hitY = Math.abs(py - p.y) <= 50;

if (hitX && hitY) {
  foundNode = nodeId;
  break;
}
}

if (foundNode) {
  if (!this._isInsideNode && this.lastNodePassed !== foundNode) {
    this.lastNodePassed = foundNode;
  }
  this._isInsideNode = true;
} else {
  this._isInsideNode = false;
 

  
}
this.syncLifeSmooth();
}
  draw(ctx) {
  const img = this.images[this.direction];
  // ✅ DIBUJAR JUGADOR
  ctx.drawImage(
    img,
    this.x + this.offsetX - 20,
    this.y + this.offsetY - 20,
    40,
    40
  );
}
 recalculatePosition(oldWidth, oldHeight, newWidth, newHeight) {
  const rx = this.x / oldWidth;
  const ry = this.y / oldHeight;

  this.x = rx * newWidth;
  this.y = ry * newHeight;
}
}