import { Enemy } from "./enemy.js";

export class Spawner {
  constructor(graph,player) {
    this.graph = graph;
    this.player=player;
    this.timer = 0;
  }

  update(enemies) {
    this.timer++;

    if (this.timer > 120) {
      const keys = Object.keys(this.graph.nodes);
      const randomNode = keys[Math.floor(Math.random() * keys.length)];

      enemies.push(new Enemy(randomNode, this.graph,this.player));
      this.timer = 0;
    }
  }
}