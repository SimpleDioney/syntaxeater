class Projectile {
    // Adicionado parametro 'isEnemy'
    constructor(x, y, targetX, targetY, isEnemy = true) {
        this.x = x;
        this.y = y;
        this.radius = isEnemy ? 6 : 4; // Tiros do player são menores e mais rápidos
        this.speed = isEnemy ? 6 : 12;
        this.color = isEnemy ? '#ff9900' : '#00ffff'; // Laranja (Inimigo) vs Cyan (Player)
        this.isEnemy = isEnemy; // Flag importante para colisão
        this.markedForDeletion = false;
        this.lifetime = 180; // 3 segundos de vida (60 fps * 3)

        // Calcula direção
        const dx = targetX - x;
        const dy = targetY - y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        this.vx = (dx / dist) * this.speed;
        this.vy = (dy / dist) * this.speed;

        // Rastro visual simples
        this.trail = [];
    }

    update() {
        this.trail.push({ x: this.x, y: this.y });
        if (this.trail.length > 5) this.trail.shift();

        this.x += this.vx;
        this.y += this.vy;

        this.lifetime--;
        if (this.lifetime <= 0) {
            this.markedForDeletion = true;
        }
    }

    draw(ctx) {
        // Cores Flat (Matte)
        const renderColor = this.isEnemy ? '#ffa94d' : '#4dadf7'; // Soft Orange vs Soft Blue

        // Rastro suavizado (Linha contínua com fade)
        if (this.trail.length > 1) {
            ctx.beginPath();
            ctx.strokeStyle = renderColor;
            ctx.lineWidth = this.radius * 0.8;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';

            // Desenha o rastro com opacidade decrescente é difícil em um único path.
            // Vamos desenhar um path único com opacidade fixa baixa para performance/estilo clean
            ctx.globalAlpha = 0.3;
            ctx.moveTo(this.trail[0].x, this.trail[0].y);
            for (let i = 1; i < this.trail.length; i++) {
                ctx.lineTo(this.trail[i].x, this.trail[i].y);
            }
            ctx.stroke();
            ctx.globalAlpha = 1.0;
        }

        // Projétil Sólido
        ctx.fillStyle = renderColor;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();

        // Brilho central branco sutil (estilo 'bala')
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius * 0.4, 0, Math.PI * 2);
        ctx.fill();
    }
}
