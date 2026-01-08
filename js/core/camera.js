class Camera {
    constructor(width, height, worldWidth, worldHeight) {
        this.x = 0;
        this.y = 0;
        this.width = width;
        this.height = height;
        this.worldWidth = worldWidth;
        this.worldHeight = worldHeight;
        
        // Screenshake properties
        this.shakePower = 0;
        this.shakeDecay = 0.9;
    }

    shake(amount) {
        this.shakePower = amount;
    }

    update(targetX, targetY) {
        // Segue o alvo
        let targetCamX = targetX - this.width / 2;
        let targetCamY = targetY - this.height / 2;

        // Suavização (Lerp) para a câmera não ser rígida demais
        this.x += (targetCamX - this.x) * 0.1;
        this.y += (targetCamY - this.y) * 0.1;

        // Limites do mundo (garante que não ultrapasse as novas dimensões)
        this.x = Math.max(0, Math.min(this.x, this.worldWidth - this.width));
        this.y = Math.max(0, Math.min(this.y, this.worldHeight - this.height));

        // Aplica o Shake
        if (this.shakePower > 0.5) {
            const dx = (Math.random() - 0.5) * this.shakePower;
            const dy = (Math.random() - 0.5) * this.shakePower;
            this.x += dx;
            this.y += dy;
            this.shakePower *= this.shakeDecay;
        } else {
            this.shakePower = 0;
        }
    }
}