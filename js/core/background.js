class Background {
    constructor(worldW, worldH) {
        this.worldW = worldW;
        this.worldH = worldH;
        this.cellSize = 100;
    }
    
    updateSize(worldW, worldH) {
        this.worldW = worldW;
        this.worldH = worldH;
    }

    draw(ctx, camera) {
        // Grid muito sutil
        ctx.strokeStyle = '#222'; // Cinza escuro
        ctx.lineWidth = 2;
        ctx.beginPath();

        // Linhas Verticais
        for (let x = 0; x <= this.worldW; x += this.cellSize) {
            ctx.moveTo(x, 0);
            ctx.lineTo(x, this.worldH);
        }

        // Linhas Horizontais
        for (let y = 0; y <= this.worldH; y += this.cellSize) {
            ctx.moveTo(0, y);
            ctx.lineTo(this.worldW, y);
        }
        ctx.stroke();

        // Bordas do Mundo (Linha Branca Simples)
        ctx.strokeStyle = '#444';
        ctx.lineWidth = 5;
        ctx.strokeRect(0, 0, this.worldW, this.worldH);
    }
}