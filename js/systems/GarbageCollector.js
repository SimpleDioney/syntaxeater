class GarbageCollector {
    constructor(worldW, worldH) {
        this.worldW = worldW;
        this.worldH = worldH;
        this.active = false;
        this.timer = 0;
        this.spawnInterval = 3600; // 60 segundos
        this.wallThickness = 80;
        this.speed = 8;
        this.position = 0;
        this.direction = 'horizontal'; // 'horizontal' ou 'vertical'
        this.color = '#ff0000';
        this.lastSpawnTime = -1; // Para evitar tocar som múltiplas vezes
    }

    update() {
        this.timer++;
        
        // Spawna parede a cada 60 segundos
        if (this.timer % this.spawnInterval === 0 && !this.active && this.timer !== this.lastSpawnTime) {
            this.activate();
            this.lastSpawnTime = this.timer;
            // Toca som quando spawna
            if (window.soundManager) {
                window.soundManager.playGarbageCollector();
            }
        }

        if (this.active) {
            // Move a parede
            if (this.direction === 'horizontal') {
                this.position += this.speed;
                // Se passou do mundo, desativa
                if (this.position > this.worldW + this.wallThickness) {
                    this.active = false;
                    this.position = 0;
                }
            } else {
                this.position += this.speed;
                if (this.position > this.worldH + this.wallThickness) {
                    this.active = false;
                    this.position = 0;
                }
            }
        }
    }

    activate() {
        this.active = true;
        this.position = -this.wallThickness; // Começa fora da tela
        // Escolhe direção aleatória
        this.direction = Math.random() < 0.5 ? 'horizontal' : 'vertical';
    }

    checkCollision(player) {
        if (!this.active) return false;
        
        if (this.direction === 'horizontal') {
            // Parede vertical se movendo horizontalmente
            if (player.x >= this.position && player.x <= this.position + this.wallThickness) {
                return true;
            }
        } else {
            // Parede horizontal se movendo verticalmente
            if (player.y >= this.position && player.y <= this.position + this.wallThickness) {
                return true;
            }
        }
        return false;
    }

    draw(ctx, camera) {
        if (!this.active) return;

        ctx.save();
        ctx.translate(-camera.x, -camera.y);

        // Efeito de brilho
        ctx.shadowBlur = 30;
        ctx.shadowColor = this.color;
        
        ctx.fillStyle = this.color;
        ctx.globalAlpha = 0.8;

        if (this.direction === 'horizontal') {
            // Parede vertical
            ctx.fillRect(this.position, 0, this.wallThickness, this.worldH);
            // Borda brilhante
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 3;
            ctx.strokeRect(this.position, 0, this.wallThickness, this.worldH);
        } else {
            // Parede horizontal
            ctx.fillRect(0, this.position, this.worldW, this.wallThickness);
            // Borda brilhante
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 3;
            ctx.strokeRect(0, this.position, this.worldW, this.wallThickness);
        }

        ctx.globalAlpha = 1.0;
        ctx.shadowBlur = 0;
        ctx.restore();
    }
}

