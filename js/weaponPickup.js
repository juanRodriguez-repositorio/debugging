import { weaponImages } from "./imgGuns.js";
import { Gun } from "./guns.js";
export class WeaponPickup {
  constructor(x, y, weaponType,controller) {
    this.x = x;               // posición en el mapa
    this.y = y;         // para colisiones con el jugador
    this.weaponType = weaponType; // "pistol", "rifle", etc.
    this.sprite = weaponImages[weaponType];       // cargaremos la imagen
    this.collected = false; 
    this.radius = this.weaponType=="pistol"?25:this.weaponType=="laser"?20:this.sprite.width;
    this.lifeTime = 60 * 10*1.5; // 10 segundos aprox a 60fps (puedes cambiarlo)
    this.gun=new Gun(weaponType)
    this.controller=controller
  }
  update(player) {
    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const dist = Math.hypot(dx, dy);
    if (dist < this.radius + player.radius && this.controller.canPickGun()) {
      this.collected = true;
      console.log(this.weaponType)
      this.controller.equipWeapon(this.gun); // tu función para equipar armas
      return
    }
    this.lifeTime--;
    if (this.lifeTime <= 0) this.collected = true;
  }


  draw(ctx) {
  if (this.collected) return;

  if (this.sprite) {
    const w = this.sprite.width;
    const h = this.sprite.height;
    ctx.drawImage(
      this.sprite,
      this.x - w / 2,  // centrar horizontalmente
      this.y - h / 2,  // centrar verticalmente
      this.weaponType=="pistol"?25:this.weaponType=="laser"?20:w,
      this.weaponType=="pistol"?20:this.weaponType=="laser"?16:h,
    );
  } else {
    ctx.fillStyle = "orange";
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
  }
}
}
