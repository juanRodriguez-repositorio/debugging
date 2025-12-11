import { WeaponPickup } from "./weaponPickup.js";
import { weaponImages } from "./imgGuns.js";
export class WeaponSpawner {
  constructor(graph, controller,weaponTypes = ["pistol","rifle","sniper","laser","shotGun"]) {
    this.graph = graph;
    this.weaponTypes = weaponTypes;
    this.pickups = [];
    this.timer=0
    this.spawnDelay = this.getRandomDelay();
    this.controller=controller
  }
  getRandomDelay() {
    return 360 + Math.floor(Math.random() * 240); 
    // entre 360 y 600 ticks
  }
  // Generar un arma aleatoria en la trinchera
  spawnWeaponAnywhere() {
    // ⛔ Máximo 5 pickups en el mapa
    if (this.pickups.length >= 5) return;
    const weaponType = this.weaponTypes[Math.floor(Math.random() * this.weaponTypes.length)];
    const radius = weaponType == "pistol" ? 25 : weaponType == "laser"  ? 20 :weaponImages[weaponType].width;
    let point;
    let valid = false;
    let safety = 0; // evita loops infinitos

    while (!valid && safety < 20) {
      safety++;
      point = this.graph.getRandomPointInTrench(radius);

      const newPickup = { x: point.x, y: point.y, radius };

      // Verificamos colisiones con armas ya existentes
      valid = !this.pickups.some(p => {
        const dx = p.x - newPickup.x;
        const dy = p.y - newPickup.y;
        return Math.hypot(dx, dy) < p.radius + newPickup.radius;
      });
    }

    if (!valid) {
      console.warn("No se encontró espacio libre para spawn de arma.");
      return;
    }

    const pickup = new WeaponPickup(point.x, point.y, weaponType,this.controller);
    this.pickups.push(pickup);
  }


  update(player) {
    this.timer++;
    // actualizar vida y colisiones
    this.pickups.forEach(p => {
      p.update(player);
    });
    // eliminar armas recogidas o expiradas
    this.pickups = this.pickups.filter(p => !p.collected);
    // generar una nueva arma cuando pase el tiempo
    if (this.timer >= this.spawnDelay) {
      this.spawnWeaponAnywhere();
      // reiniciar
      this.spawnDelay = this.getRandomDelay();
      this.timer = 0;
    }
  }
  draw(ctx) {
    this.pickups.forEach(p => p.draw(ctx));
  }
}