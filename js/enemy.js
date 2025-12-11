export class Enemy {
    constructor(startNode, graph, player) {
        this.graph = graph;
        this.player = player;

        this.currentNode = startNode;
        const p = graph.getNodePosition(startNode);
        this.x = p.x;
        this.y = p.y;

        this.speed = 1.9;
        this.radius = 14;
        this.alive = true;

        // movimiento por nodos
        this.path = [];
        this.edgeFrom = null;
        this.edgeTo = null;
        this.t = 0;
        this.life=100

        // clave del paso 1:
        this.bfsGoal = null;
        this.activationDistance = 50; // o la distancia que quieras
        this.lastNodePlayerRegistered=this.player.lastNodePassed
        this.state="BFS";
        this.targetNodeForPursuit=null
        this.oscillationPhase = Math.random() * Math.PI * 2; // fase inicial aleatoria
    


        // iniciar paso 1
        this.computePathToPlayer();
    }
    checkProximityActivation() {
    const dx = this.player.x - this.x;
    const dy = this.player.y - this.y;
    const d = Math.hypot(dx, dy);

    if (d < this.activationDistance) {
        // activar persecución inmediata
        this.state = "CHASING";
        this.lastNodePlayerRegistered=this.player.lastNodePassed
        this.clean()
    }
  }
   clean(){
      this.edgeFrom = null;
      this.edgeTo = null;
      this.t = 0;
      this.path = [];
      this.bfsGoal = null;
   }

    // BFS estándar
    bfs(start, goal) {
        if (start === goal) return [];

        const q = [start];
        const parent = {};
        const seen = new Set([start]);

        while (q.length) {
            const n = q.shift();

            for (const m of this.graph.getNeighbors(n)) {
                if (seen.has(m)) continue;
                seen.add(m);
                parent[m] = n;

                if (m === goal) {
                    // reconstruir camino
                    const path = [];
                    let cur = m;
                    while (cur !== start) {
                        path.push(cur);
                        cur = parent[cur];
                    }
                    path.reverse();
                    return path;
                }

                q.push(m);
            }
        }
        return [];
    }
  
 lateralOscillation(dx, dy, dt, mode = "NODE") {
    
    const len = Math.hypot(dx, dy);
    if (len === 0) return { offsetX: 0, offsetY: 0 };

    const perpX = -dy / len;
    const perpY = dx / len;

    // Ajustes suaves
    const magnitude = mode === "BFS" ? 4: 1; // lateral suave
    const speed = mode === "BFS" ? 4: 1;   // oscilación lenta

    // Actualizar fase
    this.oscillationPhase += speed * dt;

    const lateralOffset = Math.sin(this.oscillationPhase) * magnitude;

    const testX = this.x + perpX * lateralOffset;
    const testY = this.y + perpY * lateralOffset;
    if (!this.graph.isInsideTrench(testX, testY, this.radius)) {
        return { offsetX: 0, offsetY: 0 };
    }

    return { offsetX: perpX * lateralOffset, offsetY: perpY * lateralOffset };
}

 isValidMove(targetNodeId, eps = 7) {
      const target = this.graph.getNodePosition(targetNodeId);
      // True si el movimiento es aproximadamente solo horizontal o solo vertical
      return (Math.abs(this.x - target.x) < eps || Math.abs(this.y - target.y) < eps);
    }
    chasePlayerDirect() {
      const dx = this.player.x - this.x;
      const dy = this.player.y - this.y;
      const d = Math.hypot(dx, dy);
      if (d === 0) return;

      this.x += (dx / d) * this.speed;
      this.y += (dy / d) * this.speed;
    }
     moveStraightToNode(targetId) {
    const T = this.graph.getNodePosition(targetId);
    const dx = T.x - this.x;
    const dy = T.y - this.y;
    const dist = Math.hypot(dx, dy);

    const ARRIVAL_EPS = 2;

    // Llegada al nodo
    if (dist <= ARRIVAL_EPS) {
        this.x = T.x;
        this.y = T.y;
        this.currentNode = targetId;
        this.lastNodePlayerRegistered = targetId;
        this.clean();
        this.state = "BFS";
        return;
    }

    // Movimiento normal hacia el nodo
    let moveX = (dx / dist) * this.speed;
    let moveY = (dy / dist) * this.speed;

    // --- OSILACIÓN LATERAL ---
    const dt = 0.016; // aproximado para 60 FPS
    const lateral = this.lateralOscillation(dx, dy, dt, "NODE"); 
    moveX += lateral.offsetX;
    moveY += lateral.offsetY;

    // Aplicar movimiento
    this.x += moveX;
    this.y += moveY;

    // --- REBOTE AJUSTADO ---
    const radius = this.radius; // radio del enemigo
    if (!this.graph.isInsideTrench(this.x, this.y, radius)) {
        const { seg, proj } = this.graph.getClosestSegment(this.x, this.y);

        // Vector de entrada
        let vx = moveX;
        let vy = moveY;

        // Normal del segmento
        const nx = seg.b.y - seg.a.y;
        const ny = -(seg.b.x - seg.a.x);
        const nLen = Math.hypot(nx, ny);
        const nxn = nx / nLen;
        const nyn = ny / nLen;

        // Reflejar vector
        const dot = vx * nxn + vy * nyn;
        const rx = vx - 2 * dot * nxn;
        const ry = vy - 2 * dot * nyn;

        // Rebote más suave y limitada penetración
        const REBOUND_MAG = 0.5;  // menos que antes
        this.x += rx * REBOUND_MAG;
        this.y += ry * REBOUND_MAG;

        // Reposicionar dentro de la trinchera si quedó demasiado afuera
        const toTrenchX = proj.x - this.x;
        const toTrenchY = proj.y - this.y;
        const distanceOut = Math.hypot(toTrenchX, toTrenchY);
        if (distanceOut > 0.5) {  // ajusta tolerancia
            this.x += toTrenchX * 0.5;
            this.y += toTrenchY * 0.5;
        }
    }
}
    computePathToPlayer() {
        // nodo donde estoy
        let myNode = (this.edgeFrom !== null && this.edgeTo !== null)
                   ? this.edgeTo
                   : this.currentNode;

        // objetivo BFS = último nodo pisado por jugador
        const playerNode = this.player.lastNodePassed;
        if (!playerNode) return;

        // si estoy en el objetivo → no hay nada que hacer
        if (myNode === playerNode) {
            this.clean()
            this.state="CHASING"
            return;
        }

        // guardar objetivo (paso 1 dice que NO se cambia hasta llegar)
        this.bfsGoal = playerNode;

        // calcular ruta
        const newPath = this.bfs(myNode, this.bfsGoal);
        this.path = newPath;

        // preparar primer segmento
        if (this.path.length > 0) {
            this.edgeFrom = myNode;
            this.edgeTo = this.path[0];
            this.t = 0;
        } else {
            this.edgeFrom = null;
            this.edgeTo = null;
        }
    }

     moveAlongEdge() {
    if (!this.edgeFrom || !this.edgeTo) return;

    const A = this.graph.getNodePosition(this.edgeFrom);
    const B = this.graph.getNodePosition(this.edgeTo);

    const dx = B.x - A.x;
    const dy = B.y - A.y;
    const len = Math.hypot(dx, dy);

    if (len === 0) {
        this.t = 1;
        return;
    }

    this.t += this.speed / len;

    if (this.t >= 1) {
        // Llegada al nodo
        this.x = B.x;
        this.y = B.y;
        this.currentNode = this.edgeTo;

        // Avanzar ruta
        this.path.shift();
        this.lastNodePlayerRegistered = this.currentNode;

        if (this.path.length > 0) {
            this.edgeFrom = this.currentNode;
            this.edgeTo = this.path[0];
            this.t = 0;
        } else {
            // Llegamos al bfsGoal → PASO 2: persecución directa
            this.clean();
            this.state = "CHASING";
            return;
        }
        return;
    }

    // Movimiento interpolado
    let moveX = dx * this.t;
    let moveY = dy * this.t;

    // --- OSILACIÓN LATERAL ---
    // Dentro de update
    const dt = 0.016; // aproximado para 60 FPS
    const lateral = this.lateralOscillation(dx, dy, dt, "BFS"); 
    moveX += lateral.offsetX;
    moveY += lateral.offsetY;

    // Aplicar movimiento
    this.x = A.x + moveX;
    this.y = A.y + moveY;

    // --- REBOTE AJUSTADO ---
    const radius = this.radius;
    if (!this.graph.isInsideTrench(this.x, this.y, radius)) {
        const { seg, proj } = this.graph.getClosestSegment(this.x, this.y);

        let vx = moveX;
        let vy = moveY;

        const nx = seg.b.y - seg.a.y;
        const ny = -(seg.b.x - seg.a.x);
        const nLen = Math.hypot(nx, ny);
        const nxn = nx / nLen;
        const nyn = ny / nLen;

        const dot = vx * nxn + vy * nyn;
        const rx = vx - 2 * dot * nxn;
        const ry = vy - 2 * dot * nyn;

        const REBOUND_MAG = 0.5;
        this.x += rx * REBOUND_MAG;
        this.y += ry * REBOUND_MAG;

        const toTrenchX = proj.x - this.x;
        const toTrenchY = proj.y - this.y;
        const distanceOut = Math.hypot(toTrenchX, toTrenchY);
        if (distanceOut > 0.5) {
            this.x += toTrenchX * 0.5;
            this.y += toTrenchY * 0.5;
        }
    }
}

  update() {
      if (!this.alive) return;
      if(this.lastNodePlayerRegistered!=null && this.lastNodePlayerRegistered!==this.player.lastNodePassed && this.state=="CHASING"){
        this.state="GOSNODE";
        const neighbors = this.graph.nodes[this.currentNode].neighbors;
        let validTarget = null;
        // Primero, intentamos ir directo al nodo del jugador
        console.log(this.currentNode)
        if (neighbors.includes(this.player.lastNodePassed) && this.isValidMove(this.player.lastNodePassed, 5)) {
          validTarget = this.player.lastNodePassed;
        } else {
          // Si no es válido, recorremos los vecinos para encontrar un movimiento válido
          for (const n of neighbors) { 
            if (this.isValidMove(n,5)) {
                console.log("pasa")
                validTarget = n;
                break; // tomamos el primero que cumpla
              }
          }
        }

// Si no hay vecino válido, nos quedamos en el nodo actual
this.targetNodeForPursuit = validTarget || this.currentNode;
        
      }
      if(this.state=="GOSNODE"){
        this.moveStraightToNode(this.targetNodeForPursuit)
      }

      // Si ya estamos persiguiendo → persecución continua
      if (this.state=="CHASING") {
          this.chasePlayerDirect();
          return;
      }

      // --- PASO 3: activación por proximidad ---

      if(this.state!="CHASING") this.checkProximityActivation();
      // Si no tengo BFSGoal ni path → recalcular BFS
      if(this.state=="BFS"){
        if (!this.bfsGoal && this.path.length === 0) {
          this.computePathToPlayer();
        }
        // seguir la ruta BFS
        this.moveAlongEdge();
      }
    }

    draw(ctx) {
        ctx.font = "22px Arial";
        ctx.fillText("👾", this.x - 10, this.y + 10);
    }
}
