class Enemy {
    // Adicionado parametro 'difficulty' para escalar vida/status
    constructor(x, y, type = 'basic', difficulty = 0) {
        this.x = x;
        this.y = y;
        this.type = type;
        this.markedForDeletion = false;

        this.invulnerableFrames = 0;
        this.dashHitCooldown = 0; // NOVO: Evita que o dash bata 60x por segundo
        this.shootTimer = Math.random() * 100; // Randomiza inicio do tiro

        this.angle = 0;
        this.freezeTimer = 0;

        // Multiplicador de dificuldade (A cada nivel de dificuldade, +15% hp)
        const hpMult = 1 + (difficulty * 0.15);
        const speedMult = 1 + (difficulty * 0.02);

        switch (type) {
            case 'boss':
                this.size = 90; // Um pouco maior
                this.speed = 1.0 * speedMult; // Mais lento
                this.baseSpeed = this.speed;
                this.color = '#ff0055';
                // Boss HP reduzido e escala mais suave
                this.hp = 250 + (difficulty * 40); // Era 500 + (difficulty * 100)
                this.maxHp = this.hp;
                this.xpValue = 200;
                break;
            case 'tank':
                this.size = 28;
                this.speed = 1.3 * speedMult;
                this.baseSpeed = this.speed;
                this.color = '#aa00ff';
                this.hp = 25 * hpMult; // HP Aumentado (era 12)
                this.maxHp = this.hp;
                this.xpValue = 15;
                break;
            case 'speeder':
                this.size = 11;
                this.speed = 4.5 * speedMult; // Reduzido de 6.0 para 4.5 (menos rápido)
                this.baseSpeed = this.speed;
                this.color = '#ffff00';
                this.hp = 4 * hpMult; // Reduzido de 5 para 4 (morre mais fácil)
                this.maxHp = this.hp;
                this.xpValue = 5;
                break;
            case 'shooter':
                this.size = 20;
                this.speed = 2.5 * speedMult;
                this.baseSpeed = this.speed;
                this.color = '#ff8800';
                this.hp = 10 * hpMult; // (Era 5)
                this.maxHp = this.hp;
                this.xpValue = 8;
                break;
            case 'kamikaze':
                this.size = 18;
                this.speed = 2.0 * speedMult; // Começa devagar
                this.baseSpeed = this.speed;
                this.color = '#ff0000'; // Vermelho puro
                this.hp = 8 * hpMult;
                this.maxHp = this.hp;
                this.xpValue = 12;
                this.isPulsing = true; // Flag visual
                break;
            case 'buffer':
                this.size = 22;
                this.speed = 1.5 * speedMult; // Muito devagar
                this.baseSpeed = this.speed;
                this.color = '#00ff00'; // Verde
                this.hp = 15 * hpMult;
                this.maxHp = this.hp;
                this.xpValue = 20;
                this.linkedEnemies = []; // Lista de inimigos linkados
                this.linkRange = 200; // Alcance do link
                break;
            case 'basic':
            default:
                this.size = 15;
                this.speed = 3.8 * speedMult;
                this.baseSpeed = this.speed;
                this.color = '#ff3333';
                this.hp = 6 * hpMult; // Dobro de vida inicial (Era 3)
                this.maxHp = this.hp;
                this.xpValue = 2;
                break;
        }
    }

    takeDamage(amount = 1) {
        this.hp -= amount;
        if (this.hp <= 0) {
            this.markedForDeletion = true;
            return true;
        }
        return false;
    }

    applyFreeze(duration) {
        this.freezeTimer = duration;
    }

    update(player, projectileList) {
        // Cooldowns
        if (this.dashHitCooldown > 0) this.dashHitCooldown--;
        if (this.invulnerableFrames > 0 && this.invulnerableFrames < 999) this.invulnerableFrames--; // Não decrementa se invencível por Buffer

        // Status Effects
        let speedMult = 1.0;
        if (player.isOverclocked) {
            speedMult = player.overclockSlowMult; // Slow motion durante Overclock
        }
        
        // Time Warp: Slow em inimigos próximos do player
        if (window.timeWarpActive) {
            const dx = player.x - this.x;
            const dy = player.y - this.y;
            const dist = Math.sqrt(dx*dx + dy*dy);
            if (dist < 200) {
                speedMult *= 0.3; // 30% da velocidade (muito lento)
            }
        }
        
        if (this.freezeTimer > 0) {
            this.freezeTimer--;
            this.speed = this.baseSpeed * 0.4 * speedMult; // 40% speed + slow motion
        } else {
            this.speed = this.baseSpeed * speedMult;
        }

        const dx = player.x - this.x;
        const dy = player.y - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        this.angle += 0.02;

        if (this.type === 'boss') {
            this.x += (dx / dist) * this.speed;
            this.y += (dy / dist) * this.speed;

            this.shootTimer++;

            // ATIRA MAIS LENTO: A cada 3s (180 frames) - Era 2s (120 frames)
            if (this.shootTimer > 180) {
                this.shootTimer = 0;
                // Tiro em espiral ou explosão - Menos projéteis (12 em vez de 16)
                const count = 12;
                for (let i = 0; i < count; i++) {
                    const angle = (Math.PI * 2 / count) * i + (this.angle); // Gira com o boss
                    const tx = this.x + Math.cos(angle) * 100;
                    const ty = this.y + Math.sin(angle) * 100;
                    projectileList.push(new Projectile(this.x, this.y, tx, ty, true)); // isEnemy = true
                }
            }
        }
        // LÓGICA KAMIKAZE
        else if (this.type === 'kamikaze') {
            // Se chegar perto (200px), entra em modo berserk
            if (dist < 200 && this.color !== '#ffffff') {
                // Primeira vez que entra em modo berserk
                this.color = '#ffffff'; // Pisca branco
                this.x += (dx / dist) * (this.speed * 4); // 4x velocidade
                this.y += (dy / dist) * (this.speed * 4);
                // Toca som de alerta (apenas uma vez)
                if (window.soundManager) {
                    window.soundManager.playKamikazeWarning();
                }
            } else if (dist < 200) {
                this.color = '#ffffff';
                this.x += (dx / dist) * (this.speed * 4);
                this.y += (dy / dist) * (this.speed * 4);
            } else {
                this.color = '#ff0000';
                this.x += (dx / dist) * this.speed;
                this.y += (dy / dist) * this.speed;
            }
        }
        else if (this.type === 'shooter') {
            const safeDistance = 300;
            // Shooters tentam manter distância mas se movem mais imprevisivelmente
            if (dist > safeDistance) {
                this.x += (dx / dist) * this.speed;
                this.y += (dy / dist) * this.speed;
            } else if (dist < safeDistance - 50) {
                this.x -= (dx / dist) * (this.speed * 0.5);
                this.y -= (dy / dist) * (this.speed * 0.5);
            } else {
                // Strafe (andar de lado) quando em alcance
                this.x += (dy / dist) * 1;
                this.y -= (dx / dist) * 1;
            }

            this.shootTimer++;
            // Cadência de tiro aumentada
            if (this.shootTimer > 180) {
                this.shootTimer = 0;
                // Shooters agora tentam prever levemente o movimento (tiro mais rápido)
                let p = new Projectile(this.x, this.y, player.x, player.y, true); // isEnemy = true
                // Recalcula velocidade para tiros mais rápidos
                const dx = player.x - this.x;
                const dy = player.y - this.y;
                const dist = Math.sqrt(dx * dx + dy * dy) || 1;
                p.speed = 8;
                p.vx = (dx / dist) * p.speed;
                p.vy = (dy / dist) * p.speed;
                projectileList.push(p);
            }
        }
        // LÓGICA BUFFER (Suporte)
        else if (this.type === 'buffer') {
            // Buffer não ataca, apenas se move devagar
            if (dist > 0) {
                this.x += (dx / dist) * this.speed;
                this.y += (dy / dist) * this.speed;
            }
            
            // Atualiza links com inimigos próximos (será processado no Spawner)
            this.linkedEnemies = [];
        }
        else {
            if (dist > 0) {
                this.x += (dx / dist) * this.speed;
                this.y += (dy / dist) * this.speed;
            }
        }
    }

    draw(ctx) {
        // Cores Modernas Suaves (Matte)
        let mainColor = this.color;
        let strokeColor = '#ffffff';

        if (this.invulnerableFrames > 0 || this.dashHitCooldown > 0) {
            mainColor = '#ffffff';
        } else if (this.freezeTimer > 0) {
            mainColor = '#4dadf7'; // Soft Blue
        }

        // Configuração Comum
        ctx.fillStyle = mainColor;
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = 2; // Linhas mais finas e limpas

        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);

        // --- BOSS (Octógono Complexo) ---
        if (this.type === 'boss') {
            // Base
            this.drawPoly(ctx, 0, 0, this.size, 8); // Octógono
            ctx.fill();
            ctx.stroke();

            // Anel Rotativo Interno
            ctx.rotate(this.angle * 2);
            ctx.strokeStyle = 'rgba(255,255,255,0.3)';
            this.drawPoly(ctx, 0, 0, this.size * 0.7, 4); // Quadrado
            ctx.stroke();

            // HP Bar do Boss (Desenhada fora da rotação)
            ctx.restore();
            ctx.save();
            ctx.translate(this.x, this.y);

            const hpPct = this.hp / this.maxHp;
            const barW = 120;
            ctx.fillStyle = 'rgba(0,0,0,0.5)';
            ctx.fillRect(-barW / 2, -this.size - 40, barW, 8);
            ctx.fillStyle = '#ff6b6b';
            ctx.fillRect(-barW / 2, -this.size - 40, barW * hpPct, 8);

            ctx.restore();
            return; // Boss desenhado
        }

        // --- TANK (Hexágono Pesado) ---
        else if (this.type === 'tank') {
            this.drawPoly(ctx, 0, 0, this.size, 6);
            ctx.fill();
            ctx.stroke();

            // Núcleo interno
            ctx.fillStyle = 'rgba(0,0,0,0.2)';
            this.drawPoly(ctx, 0, 0, this.size * 0.5, 6);
            ctx.fill();
        }

        // --- SPEEDER (Triângulo Aerodinâmico) ---
        else if (this.type === 'speeder') {
            ctx.beginPath();
            ctx.moveTo(this.size, 0); // Ponta frente
            ctx.lineTo(-this.size, this.size * 0.7);
            ctx.lineTo(-this.size * 0.5, 0); // Recorte traseiro
            ctx.lineTo(-this.size, -this.size * 0.7);
            ctx.closePath();
            ctx.fill();
            // Sem borda para speeder parecer mais rápido
        }

        // --- SHOOTER (Círculo com Mira) ---
        else if (this.type === 'shooter') {
            // Corpo Principal
            ctx.beginPath();
            ctx.arc(0, 0, this.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // "Olho/Mira"
            ctx.beginPath();
            ctx.fillStyle = '#1a1b20'; // Escuro
            ctx.arc(this.size * 0.4, 0, this.size * 0.3, 0, Math.PI * 2);
            ctx.fill();
        }

        // --- KAMIKAZE (Círculo Pulsante - Pulsing signature) ---
        else if (this.type === 'kamikaze') {
            // Efeito de pulso (pulsing signature)
            let pulse = 1.0 + Math.sin(Date.now() * 0.01) * 0.2;
            
            // Círculo externo pulsante vermelho
            ctx.beginPath();
            ctx.arc(0, 0, this.size * pulse, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            
            // Círculo interno (núcleo branco)
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(0, 0, this.size * 0.5, 0, Math.PI * 2);
            ctx.fill();
            
            // Restaura cor
            ctx.fillStyle = mainColor;
        }

        // --- BUFFER (Suporte - Hexágono com Links) ---
        else if (this.type === 'buffer') {
            this.drawPoly(ctx, 0, 0, this.size, 6);
            ctx.fill();
            ctx.stroke();
            
            // Núcleo pulsante
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(0, 0, this.size * 0.4, 0, Math.PI * 2);
            ctx.fill();
        }

        // --- BASIC (Quadrado Arredondado) ---
        else {
            const r = 4; // Raio borda
            const s = this.size;
            ctx.beginPath();
            ctx.roundRect(-s, -s, s * 2, s * 2, r); // roundRect é nativo moderno
            ctx.fill();
            ctx.stroke();
        }

        ctx.restore();
    }

    // Helper para polígonos
    drawPoly(ctx, x, y, radius, sides) {
        if (sides < 3) return;
        ctx.beginPath();
        for (let i = 0; i < sides; i++) {
            const theta = (i * 2 * Math.PI / sides);
            const px = x + radius * Math.cos(theta);
            const py = y + radius * Math.sin(theta);
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        ctx.closePath();
    }
}

