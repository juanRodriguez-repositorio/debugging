import { Graph } from "./graph.js";
import { Player } from "./player.js";
import { Spawner } from "./spawner.js";
import { WeaponSpawner } from "./weaponsSpawner.js";
import { MedkitSpawner } from "./medKitSpawner.js";
import { sounds } from "./audios.js";

export class GameController {
  constructor(ctx) {
    this.ctx = ctx;
    this.graph = new Graph(document.getElementById("gameCanvas"));
    this.bullets = [];
    this.shootCooldown = 0;
    this.gunStore=document.getElementById("weapon-bar")

    this.player = new Player(this.graph.getStartNode(), this.graph,this);
    this.spawner = new Spawner(this.graph,this.player);
    this.gunSpawner=new WeaponSpawner(this.graph,this);
    this.medkitSpawner = new MedkitSpawner(this.graph, this);
    this.enemies = [];

    this.keys = { ArrowUp: false, ArrowRight: false, ArrowDown: false, ArrowLeft: false };
    this.keys[" "] = false; // disparar
    this.keys["r"] = false; // recargar
    this.keys["c"] = false; // cambiar de arma
    this.keys["q"] = false; // desechar arma
    this.currentGunsLength=0
    this.selectedGun=0
    this.arrayOfGuns=[]
    this.soundInterval=null
    this.soundFlag=false
    this.gameOverBool=false
    this.numberOfDeaths=0


    window.addEventListener("keydown", e => {
      if (e.key in this.keys) {
        this.keys[e.key] = true;
        // no llamar handleMovement aquí para evitar duplicar lógicas; lo llamamos en update()
        e.preventDefault();
      }
    });

    window.addEventListener("keyup", e => {
      if (e.key in this.keys) {
        e.preventDefault();
        if(e.key=="c" && this.keys["c"]){
          this.changeGun()
        }
        if (e.key == "q" && this.keys["q"]) {
          this.dropCurrentWeapon();
        }
        this.keys[e.key] = false;
      }
    });
  }
gameOver(){
  this.gameOverBool=true
  clearInterval(this.soundInterval)
}
getGameOver(){
  return this.gameOverBool
}
dropCurrentWeapon() {
  // ✅ Si no hay arma equipada → no hacer nada
  if (this.selectedGun === 0 || this.currentGunsLength === 0) return;

  const index = this.selectedGun - 1;

  // ✅ 1. Eliminar el arma del sistema
  this.arrayOfGuns.splice(index, 1);
  this.currentGunsLength--;

  // ✅ 2. Limpiar visualmente ese slot
  const slot = this.gunStore.children[index];
  slot.style.backgroundImage = `url("/assets/weapons/emptyGun.png")`;
  slot.style.setProperty("--ammo", 0);
  slot.style.setProperty("--ammoColor", "rgba(0,0,0,0.2)");
  slot.classList.remove("selected", "pulse");

  // ✅ 3. Correr visualmente las armas restantes
  for (let i = index; i < this.currentGunsLength; i++) {
    const gun = this.arrayOfGuns[i];
    const slot = this.gunStore.children[i];

    slot.style.backgroundImage = `url(${gun.gunSprite})`;
    this.updateAmmoUI(i);
  }

  // ✅ 4. Limpiar último slot sobrante
  const lastSlot = this.gunStore.children[this.currentGunsLength];
  lastSlot.style.backgroundImage = `url("/assets/weapons/emptyGun.png")`;
  lastSlot.style.setProperty("--ammo", 0);

  // ✅ 5. Reasignar selección
  if (this.currentGunsLength === 0) {
    // ❌ ya no quedan armas
    this.selectedGun = 0;
    this.player.currentWeapon = null;
  } else {
    // ✅ Ajustar índice si se salió del rango
    if (this.selectedGun > this.currentGunsLength) {
      this.selectedGun = this.currentGunsLength;
    }

    const newIndex = this.selectedGun - 1;
    this.player.currentWeapon = this.arrayOfGuns[newIndex];
    this.gunStore.children[newIndex].classList.add("selected", "pulse");
  }
  sounds.drop.cloneNode(true).play()
}
updateAmmoUI(index) {
  const gun = this.arrayOfGuns[index];
  const slot = this.gunStore.children[index];
  console.log(gun,slot,gun.maxAmmo)
  if (!gun || !slot || !gun.maxAmmo) return;

  console.log("hola")

  let percent = gun.ammo / gun.maxAmmo;

  // ✅ Protección total
  percent = Math.max(0, Math.min(1, percent));

  slot.style.setProperty("--ammo", percent);

  let color = "rgba(39, 173, 39, 0.28)";
  if (percent < 0.7) color = "rgba(233, 233, 11, 0.4)";
  if (percent < 0.4) color = "rgba(218, 16, 16, 0.37)";

  slot.style.setProperty("--ammoColor", color);
}
 canPickGun(){
  return this.currentGunsLength<3
 }
 equipWeapon(gun){
  this.currentGunsLength++
  this.arrayOfGuns.push(gun)
  this.updateAmmoUI(this.currentGunsLength - 1);
  this.gunStore.children[this.currentGunsLength-1].style.backgroundImage=`url(${gun.gunSprite})`
  if(this.selectedGun==0){
    this.changeGun()
  }
  sounds.reload.cloneNode(true).play()
 }
 handleMovement() {
  const p = this.player;
  const speed = 3;
  const radius = 15; // "radio" real del sprite (mitad aprox)

  let nx = p.x;
  let ny = p.y;

  if (this.keys["ArrowUp"]) {
    ny -= speed;
    p.direction = "up";
  }
  if (this.keys["ArrowDown"]) {
    ny += speed;
    p.direction = "down";
  }
  if (this.keys["ArrowLeft"]) {
    nx -= speed;
    p.direction = "left";
  }
  if (this.keys["ArrowRight"]) {
    nx += speed;
    p.direction = "right";
  }

  // ✅ VALIDACIÓN CON BORDE REAL DEL SPRITE
    const inside = this.graph.isInsideTrench(nx, ny, radius);

  if (inside) {
    p.x = nx;
    p.y = ny;
  }
}
 changeGun(){
  if(this.selectedGun+1<=this.currentGunsLength){
    this.selectedGun++;
    this.player.currentWeapon=this.arrayOfGuns[this.selectedGun-1];
    [...this.gunStore.children].forEach(slot => {
    slot.classList.remove("selected", "pulse");
  });
   this.gunStore.children[this.selectedGun-1].classList.add("selected", "pulse");
   sounds.reload.cloneNode(true).play()
  }else if(this.selectedGun!=0){
    this.selectedGun=1
    this.gunStore.children[this.currentGunsLength-1].classList.remove("selected", "pulse")
    this.gunStore.children[this.selectedGun-1].classList.add("selected", "pulse")
    this.player.currentWeapon=this.arrayOfGuns[0]
    sounds.reload.cloneNode(true).play()
  }
 }
 soundDamage(){
      if(this.soundInterval) return
      sounds.punish.cloneNode(true).play()
      this.soundInterval=setInterval(()=>{
      sounds.punish.cloneNode(true).play()
    },700)
 }
 update() {
  this.arrayOfGuns.forEach(gun=> {if(gun.interval>0) gun.interval--})
  // 1️⃣ Procesar movimiento del jugador PRIMERO (importantísimo)
  this.handleMovement();

  // Actualizamos AL JUGADOR antes que nada para que su estado (lastNodePassed) esté
  // listo cuando los enemigos se actualicen.
  this.player.update();

  // 2️⃣ Disparo (crear balas)
  if (this.shootCooldown > 0) this.shootCooldown--;

  if (this.keys[" "] && this.shootCooldown === 0) {

    this.player.shoot(this.bullets,this);
    this.shootCooldown = 15; // 15 frames entre disparos
  }

  // 3️⃣ Actualizar balas
  this.bullets.forEach(b => {
    b.update();

    const canvas = this.ctx.canvas;
    if (b.x < 0 || b.x > canvas.width || b.y < 0 || b.y > canvas.height) {
      b.alive = false;
    }
  });

  // 4️⃣ Actualizar spawn y enemigos (ahora el enemigo ve el player actualizado)
  this.spawner.update(this.enemies);
  this.enemies.forEach(enemy => enemy.update(this.player));

  // 5️⃣ BLOQUE DE COLISIONES
  this.bullets.forEach(bullet => {
    this.enemies.forEach(enemy => {
      const dx = bullet.x - enemy.x;
      const dy = bullet.y - enemy.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      if (dist < enemy.radius + bullet.radius) {
        enemy.life -= bullet.damage;
        sounds.hitEnemy.cloneNode(true).play()
        bullet.alive = false;

        if (enemy.life <= 0) {
          enemy.alive = false;
          this.numberOfDeaths++
        };
      }
    });
  });

  this.enemies.forEach(enemy => {
    const dx = enemy.x - this.player.x;
    const dy = enemy.y - this.player.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < 20) {
      this.player.takeDamage(0.3);
      this.soundDamage();
      this.soundFlag=true
    }
  });
  if(!this.soundFlag) {
    clearInterval(this.soundInterval);
    this.soundInterval=null
  }
  this.soundFlag=false

  // 6️⃣ Limpiar bichos muertos
  this.enemies = this.enemies.filter(e => e.alive);

  // 7️⃣ Limpiar balas muertas
  this.bullets = this.bullets.filter(b => b.alive);

  // 8️⃣ Actualizar HUD
  this.updateHUD();
  this.gunSpawner.update(this.player);
  this.medkitSpawner.update(this.player);
}
draw() {
  const canvas = this.ctx.canvas;

  // ✅ BORRAR TODO EL CANVAS REAL (pantalla completa)
  this.ctx.clearRect(0, 0, canvas.width, canvas.height);

  this.graph.draw(this.ctx);
  this.player.draw(this.ctx);

  this.enemies.forEach(enemy => enemy.draw(this.ctx));
  this.bullets.forEach(b => b.draw(this.ctx));
  this.gunSpawner.draw(this.ctx);
  this.medkitSpawner.draw(this.ctx);
}
updateHUD() {
  document.getElementById("hud-enemies").textContent = this.numberOfDeaths;
}
}