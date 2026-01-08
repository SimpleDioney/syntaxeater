class Orb {
    constructor(x, y, value) {
        this.x = x;
        this.y = y;
        this.value = value;
        this.radius = 3 + (value * 0.5); 
        this.color = value > 1 ? '#b197fc' : '#4dadf7'; // Roxo se valioso, Azul normal
        
        // Removemos o magnetRadius fixo daqui, pois agora depende do player
        this.speed = 0;
    }
    
    update(player) {
        const dx = player.x - this.x;
        const dy = player.y - this.y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        
        // USA O ALCANCE DO PLAYER
        if (dist < player.pickupRange) {
            this.speed += 0.8; // Puxa um pouco mais rápido
            this.x += (dx / dist) * this.speed;
            this.y += (dy / dist) * this.speed;
        }
    }
    draw(ctx) {
        ctx.shadowBlur = 5; ctx.shadowColor = this.color;
        ctx.fillStyle = this.color;
        ctx.beginPath(); ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
    }
}

class DataCache {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.radius = 200; // Raio da zona de hack (aumentado de 120 para 200px)
        this.progress = 0;
        this.maxProgress = 300; // 5 segundos (60 frames * 5)
        this.isHacking = false;
        this.isCompleted = false;
        
        // Visual
        this.pulse = 0;
        this.color = '#00ff88'; // Verde Matrix
    }

    update(player, spawner) {
        if (this.isCompleted) return;

        const dx = player.x - this.x;
        const dy = player.y - this.y;
        const dist = Math.sqrt(dx*dx + dy*dy);

        // Se player está dentro do círculo
        if (dist < this.radius) {
            this.progress++;
            this.isHacking = true;

            // A cada 3 segundos hackeando (180 frames), spawna um inimigo perto para atrapalhar
            // Spawn apenas se já tiver progresso (>= 60 = 1 segundo hackeado)
            if (this.progress % 180 === 0 && this.progress >= 60 && this.progress < this.maxProgress) {
                // Spawn forçado mais longe do cache (400px em vez de 300px)
                let angle = Math.random() * Math.PI * 2;
                let ex = this.x + Math.cos(angle) * 400;
                let ey = this.y + Math.sin(angle) * 400;
                spawner.enemies.push(new Enemy(ex, ey, 'kamikaze', spawner.difficulty));
            }

        } else {
            this.isHacking = false;
            // Progresso cai mais devagar se sair da área (-0.5 em vez de -2)
            if (this.progress > 0) this.progress -= 0.5; 
        }

        // Completo!
        if (this.progress >= this.maxProgress) {
            this.isCompleted = true;
            return true; // Sinaliza que completou
        }
        return false;
    }

    draw(ctx) {
        if (this.isCompleted) return;

        // Efeito de pulso
        this.pulse += 0.05;
        const glow = 10 + Math.sin(this.pulse) * 10;

        // Fundo semi-transparente da zona (mais visível)
        ctx.globalAlpha = 0.1;
        ctx.fillStyle = this.isHacking ? '#ffffff' : this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1.0;

        // Anel externo pulsante
        ctx.strokeStyle = this.isHacking ? '#ffffff' : this.color;
        ctx.lineWidth = 4;
        ctx.shadowBlur = glow;
        ctx.shadowColor = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Linha tracejada interna
        ctx.beginPath();
        ctx.strokeStyle = this.isHacking ? '#ffffff' : this.color;
        ctx.lineWidth = 2;
        ctx.setLineDash([10, 5]); // Linha tracejada mais visível
        ctx.arc(this.x, this.y, this.radius - 10, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Desenha o Cubo Central (mais visível)
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.pulse * 0.5); // Rotação sutil
        
        ctx.shadowBlur = 20;
        ctx.shadowColor = this.color;
        ctx.fillStyle = this.color;
        
        // Cubo com brilho
        ctx.fillRect(-20, -20, 40, 40);
        
        // Bordas do cubo
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.strokeRect(-20, -20, 40, 40);
        
        // Linhas internas do cubo
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-20, -20);
        ctx.lineTo(20, 20);
        ctx.moveTo(20, -20);
        ctx.lineTo(-20, 20);
        ctx.stroke();
        
        ctx.restore();
        ctx.shadowBlur = 0;

        // Barra de Progresso Circular (mais visível)
        if (this.progress > 0) {
            const pct = this.progress / this.maxProgress;
            ctx.beginPath();
            ctx.strokeStyle = '#ffff00';
            ctx.lineWidth = 6;
            ctx.shadowBlur = 10;
            ctx.shadowColor = '#ffff00';
            ctx.arc(this.x, this.y, 45, -Math.PI/2, (-Math.PI/2) + (Math.PI * 2 * pct));
            ctx.stroke();
            ctx.shadowBlur = 0;
            
            // Texto de progresso
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 14px monospace';
            ctx.textAlign = 'center';
            ctx.fillText(Math.floor(pct * 100) + '%', this.x, this.y + 5);
        } else {
            // Texto "HACK" quando não está hackeando
            ctx.fillStyle = this.color;
            ctx.font = 'bold 12px monospace';
            ctx.textAlign = 'center';
            ctx.fillText('HACK', this.x, this.y - 60);
        }
    }
}

class LootSystem {
    constructor() { 
        this.orbs = []; 
        this.caches = []; // Lista de caches de dados
        this.timer = 0;
        console.log('LootSystem inicializado com caches:', this.caches);
    }
    
    drop(x, y, value = 1) { this.orbs.push(new Orb(x, y, value)); }

    spawnCache(player, worldW, worldH) {
        // Garantia de segurança
        if (!this.caches) {
            this.caches = [];
            console.log('Caches inicializados!');
        }
        
        // Spawna longe do player
        let angle = Math.random() * Math.PI * 2;
        let dist = 600 + Math.random() * 400;
        let x = player.x + Math.cos(angle) * dist;
        let y = player.y + Math.sin(angle) * dist;
        
        // Clamp no mundo
        x = Math.max(100, Math.min(worldW - 100, x));
        y = Math.max(100, Math.min(worldH - 100, y));
        
        const cache = new DataCache(x, y);
        this.caches.push(cache);
        console.log('DataCache criado em:', x, y, 'Total de caches:', this.caches.length);
        
        // Retorna posição para aviso visual
        return {x, y}; 
    }

    update(player, spawner, onLevelUp, particleSystem, textManager) { 
        // Orbs existentes...
        this.orbs.forEach(orb => orb.update(player));
        
        // Gerencia Caches
        if (!this.caches) this.caches = []; // Garantia de segurança
        for (let i = this.caches.length - 1; i >= 0; i--) {
            let cache = this.caches[i];
            let completed = cache.update(player, spawner);
            
            if (completed) {
                // RECOMPENSA!
                particleSystem.explode(cache.x, cache.y, '#00ff88', 30);
                textManager.showDamage(cache.x, cache.y, "SYSTEM HACKED!", true);
                
                // Som de sucesso
                if (window.soundManager) {
                    window.soundManager.playDataHacked();
                }
                
                // Dropa MUITA XP
                for(let k=0; k<20; k++) {
                    let angle = Math.random() * Math.PI * 2;
                    let d = Math.random() * 50;
                    this.drop(cache.x + Math.cos(angle)*d, cache.y + Math.sin(angle)*d, 10); // Orbs valiosos
                }
                
                // Cura o player
                player.hp = Math.min(player.hp + 50, player.maxHp);
                
                this.caches.splice(i, 1);
            }
        }
    }

    draw(ctx) { 
        // Desenha caches primeiro (no chão)
        if (this.caches && this.caches.length > 0) {
            this.caches.forEach(c => {
                if (c && !c.isCompleted) {
                    c.draw(ctx);
                }
            });
        }
        // Desenha orbs depois (sobre o chão)
        this.orbs.forEach(orb => orb.draw(ctx)); 
    }
}