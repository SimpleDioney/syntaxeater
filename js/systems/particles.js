class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.color = color;
        // Explode em direção aleatória
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 3 + 1;
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
        
        this.life = 1.0; // Opacidade (vai sumindo)
        this.decay = Math.random() * 0.03 + 0.02; // Velocidade que some
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.life -= this.decay;
    }

    draw(ctx) {
        ctx.globalAlpha = this.life; // Define transparência
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, 2, 0, Math.PI * 2); // Partículas pequenas
        ctx.fill();
        ctx.globalAlpha = 1.0; // Reseta transparência para o resto do jogo
    }
}

class ParticleSystem {
    constructor() {
        this.particles = [];
    }

    // Cria uma explosão
    explode(x, y, color, count = 8) {
        for (let i = 0; i < count; i++) {
            this.particles.push(new Particle(x, y, color));
        }
    }

    update() {
        this.particles.forEach(p => p.update());
        // Remove partículas invisíveis
        this.particles = this.particles.filter(p => p.life > 0);
    }

    draw(ctx) {
        this.particles.forEach(p => p.draw(ctx));
    }
}