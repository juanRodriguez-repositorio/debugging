export class Medkit {
  constructor(graph, x, y) {
    this.graph = graph;
    this.x = x;
    this.y = y;
    this.radius = 10;
    this.healAmount = 20;
    this.alive = true;
    this.image = new Image();
    this.image.src = "assets/medkitImage.png"; // tu PNG aquí
  }

  draw(ctx) {
    ctx.drawImage(
      this.image,
      this.x - 10,
      this.y - 10,
      20,
      20
    );
  }
}
