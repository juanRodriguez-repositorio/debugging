import { sounds } from "./audios.js";
export class Gun {
  constructor(weaponType) {
    switch (weaponType) {
      case "laser":
        this.name = "laser";
        this.damage = 20;
        this.range = 300;
        this.ammo = 50;
        this.maxAmmo=this.ammo
        this.radius = 3;
        this.gunSprite = "/assets/weapons/showLaser.png";
        this.color = "#a53aa0ff";
        this.dx = 6;
        this.dy = 6;
        this.interval=5
        this.initialInterval=this.interval
        break;

      case "rifle":
        this.name = "rifle";
        this.damage = 40;
        this.range = 700;
        this.ammo = 30;
        this.maxAmmo=this.ammo
        this.radius = 4;
        this.gunSprite = "/assets/weapons/showRifle.png";
        this.color = "#eee2e2ff";
        this.dx = 11;
        this.dy = 11;
        this.interval=4;
        this.initialInterval=this.interval;
        break;

      case "sniper":
        this.name = "sniper";
        this.damage = 50;
        this.range = 1000;
        this.ammo = 5;
        this.maxAmmo=this.ammo
        this.radius = 4;
        this.gunSprite = "/assets/weapons/showSniper.png";
        this.color = "#23c0c5ff";
        this.dx = 10;
        this.dy = 10;
        this.interval=20;
        this.initialInterval=this.interval;
        break;

      case "shotGun":
        this.name = "shotGun";
        this.damage = 100;
        this.range = 100;
        this.ammo = 5;
        this.maxAmmo=this.ammo
        this.radius = 6;
        this.gunSprite = "/assets/weapons/showShotGun.png";
        this.color = "#3c8015ff";
        this.dx = 8;
        this.dy = 8;
        this.interval=30
        this.initialInterval=this.interval;
        break;

      case "pistol":
        this.name = "pistol";
        this.damage = 25;
        this.range = 450;
        this.ammo = 50;
        this.maxAmmo=this.ammo
        this.radius = 5;
        this.gunSprite = "/assets/weapons/showPistol.png";
        this.color = "yellow";
        this.dx = 7;
        this.dy = 7;
        this.interval=8
        this.initialInterval=this.interval
        break;

      default:
        throw new Error("Unknown weapon type: " + weaponType);
      
    }
    this.sound=sounds[weaponType]
  }
}
