import { sounds } from "./audios.js";
import { Medkit } from "./medKit.js";

export class MedkitSpawner {
  constructor(graph, controller) {
    this.graph = graph;
    this.controller = controller;

    this.items = [];
    this.spawnCooldown = 0;
  }

    update(player) {

    // ✅ colisión con jugador
    this.items.forEach(item => {
      const dx = item.x - player.x;
      const dy = item.y - player.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < item.radius + player.radius) {
        player.life += item.healAmount;
        player.visualLife = player.life;

        if (player.life > player.maxLife) {
          player.life = player.maxLife;
          player.visualLife = player.life;
        }

        item.alive = false;
        sounds.healing.cloneNode(true).play()
      }
    });

    // ✅ limpiar eliminados
    this.items = this.items.filter(i => i.alive);

    // cooldown del spawn
    if (this.spawnCooldown > 0) {
      this.spawnCooldown--;
    }

    // ❌ no spawnear si hay demasiados
    if (this.items.length >= 5) return;

    // ❌ no spawnear si cooldown activo
    if (this.spawnCooldown > 0) return;

    // 🎲 intento de spawn aleatorio
    if (Math.random() < 0.002) {
      const p = this.graph.getRandomPointInTrench(18);
      if (!p) return;

      // ❌ evitar caída en el mismo lugar
      const tooClose = this.items.some(i => {
        const dx = i.x - p.x;
        const dy = i.y - p.y;
        return Math.sqrt(dx * dx + dy * dy) < 40; // distancia mínima entre curas
      });

      if (tooClose) return;

      // ✅ crear medkit
      this.items.push(new Medkit(this.graph, p.x, p.y));
      this.spawnCooldown = 300;
    }
  }


  draw(ctx) {
    this.items.forEach(item => item.draw(ctx));
  }
}