export class Graph {
  constructor(canvas) {
    this.canvas = canvas;
    this.trenchWidth = 100;

    this.portalImg = new Image();
    this.portalImg.src = "assets/portal.png";

    this.nodes = {
      A: { x: 0.1, y: 0.2, neighbors: ["B", "D"] },
      B: { x: 0.5, y: 0.2, neighbors: ["A", "C", "E"] },
      C: { x: 0.9, y: 0.2, neighbors: ["B", "F"] },
      D: { x: 0.1, y: 0.5, neighbors: ["A", "E", "G"] },
      E: { x: 0.5, y: 0.5, neighbors: ["B", "D", "F", "H"] },
      F: { x: 0.9, y: 0.5, neighbors: ["C", "E", "I"] },
      G: { x: 0.1, y: 0.8, neighbors: ["D", "H"] },
      H: { x: 0.5, y: 0.8, neighbors: ["G", "E", "I"] },
      I: { x: 0.9, y: 0.8, neighbors: ["H", "F"] }
    };
  }


  // Posición absoluta del nodo (en pixeles)
  getNodePosition(nodeId) {
    const n = this.nodes[nodeId];
    return { x: n.x * this.canvas.width, y: n.y * this.canvas.height };
  }

  getNeighbors(nodeId) {
    return this.nodes[nodeId].neighbors;
  }

  getStartNode() { return "A"; }

  // --- SEGMENTOS (pares únicos)
  getSegments() {
    const segments = [];
    const seen = new Set();
    for (let key in this.nodes) {
      const aPos = this.getNodePosition(key);
      for (let n of this.nodes[key].neighbors) {
        const id = key < n ? `${key}-${n}` : `${n}-${key}`;
        if (seen.has(id)) continue;
        seen.add(id);
        segments.push({
          aId: key,
          bId: n,
          a: aPos,
          b: this.getNodePosition(n)
        });
      }
    }
    return segments;
  }

  getClosestNode(px, py) {
  let best = null;
  let bestDist = Infinity;

  for (const id in this.nodes) {
    const p = this.getNodePosition(id);
    const dx = p.x - px;
    const dy = p.y - py;
    const d = dx*dx + dy*dy;

    if (d < bestDist) {
      bestDist = d;
      best = id;
    }
  }
  return best;
}
  // Distancia punto ↔ segmento y proyección (devuelve t [0..1] y punto proyectado)
  projectPointOnSegment(px, py, ax, ay, bx, by) {
    const dx = bx - ax;
    const dy = by - ay;
    const l2 = dx * dx + dy * dy;
    if (l2 === 0) return { t: 0, x: ax, y: ay };
    let t = ((px - ax) * dx + (py - ay) * dy) / l2;
    t = Math.max(0, Math.min(1, t));
    const cx = ax + t * dx;
    const cy = ay + t * dy;
    const dist = Math.hypot(px - cx, py - cy);
    return { t, x: cx, y: cy, dist };
  }

  // Devuelve el segmento más cercano con su info
  getClosestSegment(px, py) {
    const segs = this.getSegments();
    let best = null;
    for (const s of segs) {
      const proj = this.projectPointOnSegment(px, py, s.a.x, s.a.y, s.b.x, s.b.y);
      if (!best || proj.dist < best.proj.dist) {
        best = { seg: s, proj };
      }
    }
    return best; // { seg: {a,b,aId,bId}, proj: {t,x,y,dist} }
  }
  
  getPath(startId, endId) {
  if (startId === endId) return [startId];

  const queue = [ startId ];
  const came = { [startId]: null };

  while (queue.length > 0) {
    const cur = queue.shift();

    for (const nb of this.nodes[cur].neighbors) {
      if (!(nb in came)) {
        came[nb] = cur;
        queue.push(nb);
        if (nb === endId) break;
      }
    }
  }

  if (!(endId in came)) return null;

  // reconstruir camino
  const path = [];
  let cur = endId;
  while (cur !== null) {
    path.push(cur);
    cur = came[cur];
  }

  return path.reverse();
}
  // chequear si (x,y) con radio cabe dentro de una trinchera (misma lógica previa)
  isInsideTrench(x, y, radius = 0) {
    const trenchRadius = this.trenchWidth / 2;
    const segs = this.getSegments();
    for (const s of segs) {
      const proj = this.projectPointOnSegment(x, y, s.a.x, s.a.y, s.b.x, s.b.y);
      if (proj.dist <= trenchRadius - radius) return true;
    }
    return false;
  }
  getRandomPointInTrench(radius = 0) {
    const trenchHalfWidth = this.trenchWidth / 2;
    const allowedHalfWidth = trenchHalfWidth - radius;

    // Si no cabe, devolvemos null
    if (allowedHalfWidth <= 0) {
        console.warn("El radio es demasiado grande para la trinchera.");
        return null;
    }

    // 1. Obtener segmentos del grafo
    const segments = this.getSegments();

    // 2. Longitudes
    const lengths = segments.map(s => {
        const dx = s.b.x - s.a.x;
        const dy = s.b.y - s.a.y;
        return Math.sqrt(dx*dx + dy*dy);
    });

    const totalLength = lengths.reduce((a,b) => a+b, 0);
    const r = Math.random() * totalLength;

    // 3. Seleccionar un segmento según su longitud
    let acc = 0;
    let index = 0;
    for (let i = 0; i < lengths.length; i++) {
        acc += lengths[i];
        if (r <= acc) {
            index = i;
            break;
        }
    }

    const seg = segments[index];
    const dx = seg.b.x - seg.a.x;
    const dy = seg.b.y - seg.a.y;

    // 4. Elegir punto aleatorio sobre el segmento
    const t = Math.random();
    const baseX = seg.a.x + dx * t;
    const baseY = seg.a.y + dy * t;

    // 5. Vector perpendicular normalizado
    const len = Math.sqrt(dx*dx + dy*dy);
    const nx = -dy / len;
    const ny = dx / len;

    // 6. Desplazamiento lateral respetando radio
    const offset = (Math.random()*2 - 1) * allowedHalfWidth;

    // 7. Punto final redondeado a enteros
    return {
        x: Math.round(baseX + nx * offset),
        y: Math.round(baseY + ny * offset)
    };
  }

  draw(ctx) {
    ctx.strokeStyle = "#5b3a1a";
    ctx.lineWidth = this.trenchWidth;
    ctx.lineCap = "round";
    for (const s of this.getSegments()) {
      ctx.beginPath();
      ctx.moveTo(s.a.x, s.a.y);
      ctx.lineTo(s.b.x, s.b.y);
      ctx.stroke();
    }
    // nodos (debug)
    // ✅ NODOS CON IMAGEN DE PORTAL
    for (const id in this.nodes) {
      const p = this.getNodePosition(id);

      const size = 50; // tamaño del portal

      if (this.portalImg.complete) {
        ctx.drawImage(
        this.portalImg,
        p.x - size / 2,
        p.y - size / 2,
        size,
        size
        );
      }
    }
  }
}
