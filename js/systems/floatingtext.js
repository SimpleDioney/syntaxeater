class FloatingText {
    constructor(x, y, text, color, size = 16) {
        this.x = x;
        this.y = y;
        this.text = text;
        this.color = color;
        this.size = size;
        this.life = 1.0; // Opacidade
        this.velocity = -1; // Sobe
    }

    update() {
        this.y += this.velocity;
        this.life -= 0.02; // Desaparece gradualmente
    }

    draw(ctx) {
        ctx.globalAlpha = Math.max(0, this.life);
        ctx.fillStyle = this.color;
        ctx.font = `bold ${this.size}px 'Outfit', sans-serif`;
        ctx.shadowBlur = 5;
        ctx.shadowColor = '#000';
        ctx.fillText(this.text, this.x, this.y);
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1.0;
    }
}

class TextManager {
    constructor() {
        this.texts = [];
    }

    // Atalho para dano no inimigo (Branco/Crítico)
    showDamage(x, y, amount, isCrit = false) {
        const color = isCrit ? '#ff00ff' : '#fff';
        const size = isCrit ? 24 : 14;
        const txt = isCrit ? `${amount}!` : amount;
        this.texts.push(new FloatingText(x, y, txt, color, size));
    }

    // Atalho para dano no player (Vermelho)
    showPlayerDamage(x, y, amount) {
        this.texts.push(new FloatingText(x, y, `-${amount}`, '#ff0000', 20));
    }

    update() {
        this.texts.forEach(t => t.update());
        this.texts = this.texts.filter(t => t.life > 0);
    }

    draw(ctx) {
        this.texts.forEach(t => t.draw(ctx));
    }
}