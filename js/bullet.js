
export class Bullet {
    constructor(graph,x, y, dx, dy, damage = 10, range = 500, color = "yellow", radius = 3) {
        this.x = x;
        this.graph=graph
        this.y = y;
        this.dx = dx;
        this.dy = dy;
        this.damage = damage;
        this.range = range;
        this.color = color;
        this.radius = radius; 
        this.distanceTravelled = 0;
        this.alive = true;

    }

    update() {
        this.x += this.dx;
        this.y += this.dy;
        this.distanceTravelled += Math.hypot(this.dx, this.dy);
        if (this.distanceTravelled >= this.range) this.alive = false;
         // 2️⃣ Morir si sale de la trinchera
        if (!this.graph.isInsideTrench(this.x, this.y, this.radius)) {
         this.alive = false;
        }
    }

    draw(ctx) {
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
    }
}