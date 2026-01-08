class Spawner {
    constructor(worldW, worldH) {
        this.worldW = worldW;
        this.worldH = worldH;
        this.enemies = [];
        this.projectiles = [];
        this.timer = 0;
        
        // --- REBALANCEAMENTO ---
        this.spawnInterval = 40; // Muito mais rápido (era 80)
        this.maxEnemies = 100;   // Começa com mais (era 50)
        this.capAbsoluto = 400;  // Limite da Engine
        this.difficulty = 0;
        
        this.bossTimer = 0;
        this.bossInterval = 2400; // 40s
    }
    
    updateSize(worldW, worldH) {
        this.worldW = worldW;
        this.worldH = worldH;
    }

    update(player) {
        this.timer++;
        this.bossTimer++;
        
        // Salva referência do player globalmente para Port Scanner
        window.player = player;
        
        // Aumenta dificuldade a cada 15 segundos (900 frames)
        if (this.timer % 900 === 0) {
            this.difficulty++;
            // Diminui o intervalo de spawn
            if (this.spawnInterval > 10) this.spawnInterval -= 2;
            // Aumenta limite de inimigos
            if (this.maxEnemies < this.capAbsoluto) this.maxEnemies += 15;
            
            console.log(`Difficulty UP: ${this.difficulty}. Max Enemies: ${this.maxEnemies}. Interval: ${this.spawnInterval}`);
        }

        // SPAWN
        if (this.enemies.length < this.maxEnemies) {
            if (this.timer % this.spawnInterval === 0) { // Usando módulo para garantir spawn constante
                // Spawn em grupos (Cluster Spawn)
                // Quanto maior a dificuldade, maior a chance de spawnar 2 ou 3 de uma vez
                let waveSize = 1 + Math.floor(this.difficulty / 5);
                for(let i=0; i<waveSize; i++) {
                    this.spawn(player);
                }
            }
        }

        // BOSS
        if (this.bossTimer >= this.bossInterval) {
            this.spawnBoss(player);
            this.bossTimer = 0;
            this.bossInterval = 3600; // 60s
        }

        // CLEANUP (ANTES de processar colisões para evitar inimigos invisíveis)
        this.enemies = this.enemies.filter(e => {
            if (e.markedForDeletion) {
                return false; // Remove marcados para deleção
            }
            const dx = e.x - player.x;
            const dy = e.y - player.y;
            const distSq = dx*dx + dy*dy;
            
            // Boss sempre mantém (pode estar longe mas é importante)
            if (e.type === 'boss') return true; 
            
            // Remove inimigos muito longe (aumentado de 2000px para 1500px para ser mais agressivo)
            if (distSq > 2250000) return false; // 1500px range (mais próximo)
            
            return true;
        });

        // Processa links do Buffer (antes de update dos inimigos)
        // PRIMEIRO: Limpa links antigos - reseta inimigos que tinham invulnerabilidade de Buffer
        this.enemies.forEach(enemy => {
            if (enemy.type !== 'buffer' && enemy.invulnerableFrames === 999) {
                enemy.invulnerableFrames = 0; // Reseta antes de recalcular links
            }
        });

        // DEPOIS: Aplica novos links
        this.enemies.forEach(buffer => {
            if (buffer.type === 'buffer' && !buffer.markedForDeletion) {
                buffer.linkedEnemies = [];
                this.enemies.forEach(enemy => {
                    if (enemy !== buffer && enemy.type !== 'buffer' && !enemy.markedForDeletion) {
                        const dx = enemy.x - buffer.x;
                        const dy = enemy.y - buffer.y;
                        const dist = Math.sqrt(dx*dx + dy*dy);
                        if (dist < buffer.linkRange) {
                            buffer.linkedEnemies.push(enemy);
                            // Torna inimigo invencível
                            enemy.invulnerableFrames = 999; // Valor alto para manter invencível
                        }
                    }
                });
            }
        });

        // ATUALIZA APENAS INIMIGOS PRÓXIMOS (otimização e evita bugs)
        // Inimigos muito longe não precisam se mover/atirar até estarem próximos
        const updateRadius = 2000; // Atualiza inimigos dentro de 2000px
        this.enemies.forEach(e => {
            if (e.type === 'boss') {
                // Boss sempre atualiza (importante)
                e.update(player, this.projectiles);
            } else {
                const dx = e.x - player.x;
                const dy = e.y - player.y;
                const distSq = dx*dx + dy*dy;
                // Só atualiza se estiver próximo (economiza processamento e evita movimento de inimigos invisíveis)
                if (distSq < updateRadius * updateRadius) {
                    e.update(player, this.projectiles);
                }
            }
        });
        
        this.projectiles.forEach(p => p.update());
        this.projectiles = this.projectiles.filter(p => 
            !p.markedForDeletion && p.x > 0 && p.x < this.worldW && p.y > 0 && p.y < this.worldH
        );
    }

    draw(ctx) {
        // Desenha links do Buffer primeiro (atrás dos inimigos)
        this.enemies.forEach(buffer => {
            if (buffer.type === 'buffer' && buffer.linkedEnemies && buffer.linkedEnemies.length > 0) {
                ctx.strokeStyle = '#00ff00';
                ctx.lineWidth = 2;
                ctx.globalAlpha = 0.5;
                buffer.linkedEnemies.forEach(enemy => {
                    ctx.beginPath();
                    ctx.moveTo(buffer.x, buffer.y);
                    ctx.lineTo(enemy.x, enemy.y);
                    ctx.stroke();
                });
                ctx.globalAlpha = 1.0;
            }
        });
        
        this.enemies.forEach(e => e.draw(ctx));
        this.projectiles.forEach(p => p.draw(ctx));
    }

    spawnBoss(player) {
        // Remove inimigos muito pertos para não bugar
        this.enemies = this.enemies.filter(e => {
            const dx = e.x - player.x;
            const dy = e.y - player.y;
            return (dx*dx + dy*dy) > 100000; 
        });

        // Boss spawna mais longe também (800px em vez de 600px)
        const bossDistance = 800;
        const angle = Math.random() * Math.PI * 2;
        let x = player.x + Math.cos(angle) * bossDistance;
        let y = player.y + Math.sin(angle) * bossDistance;
        
        // Garante que tá dentro do mapa
        x = Math.max(100, Math.min(this.worldW - 100, x));
        y = Math.max(100, Math.min(this.worldH - 100, y));

        // Passa a dificuldade para o Boss ficar monstro
        this.enemies.push(new Enemy(x, y, 'boss', this.difficulty));
        
        // Som de spawn do boss
        if (window.soundManager) {
            window.soundManager.playBossSpawn();
        }
    }

    spawn(player) {
        // Lógica de spawn fora da tela (360 graus)
        // Distância mínima baseada na diagonal da viewport (camera width/height)
        // Considerando viewport grande, usar distância mínima absoluta de 1200px
        const minDistance = 1200; // Aumentado de 1000 para 1200 (garantir fora da tela sempre)
        const maxDistance = 1600; // Aumentado de 1400 para 1600
        const dist = minDistance + Math.random() * (maxDistance - minDistance);
        
        const angle = Math.random() * Math.PI * 2;
        let x = player.x + Math.cos(angle) * dist;
        let y = player.y + Math.sin(angle) * dist;

        // Verificação rigorosa de distância (múltiplas tentativas)
        let attempts = 0;
        let validPosition = false;
        
        while (attempts < 10) { // Aumentado de 5 para 10 tentativas
            const dx = x - player.x;
            const dy = y - player.y;
            const distFromPlayer = Math.sqrt(dx * dx + dy * dy);
            
            // Verifica se está na distância correta
            if (distFromPlayer >= minDistance && distFromPlayer <= maxDistance) {
                // Verifica também se está longe o suficiente após o clamp
                let clampedX = Math.max(50, Math.min(this.worldW - 50, x));
                let clampedY = Math.max(50, Math.min(this.worldH - 50, y));
                const dxClamped = clampedX - player.x;
                const dyClamped = clampedY - player.y;
                const distAfterClamp = Math.sqrt(dxClamped * dxClamped + dyClamped * dyClamped);
                
                // Se após o clamp ainda está na distância mínima, posição válida
                if (distAfterClamp >= minDistance) {
                    validPosition = true;
                    x = clampedX;
                    y = clampedY;
                    break;
                }
            }
            
            // Se não passou na validação, tenta novamente
            const newAngle = Math.random() * Math.PI * 2;
            const newDist = minDistance + Math.random() * (maxDistance - minDistance);
            x = player.x + Math.cos(newAngle) * newDist;
            y = player.y + Math.sin(newAngle) * newDist;
            attempts++;
        }
        
        // Se após todas as tentativas não encontrou posição válida, força distância mínima
        if (!validPosition) {
            const dx = x - player.x;
            const dy = y - player.y;
            const distFromPlayer = Math.sqrt(dx * dx + dy * dy) || 1;
            // Força distância mínima mesmo após clamp
            x = player.x + (dx / distFromPlayer) * minDistance;
            y = player.y + (dy / distFromPlayer) * minDistance;
        }

        // Clamp final no mundo
        x = Math.max(50, Math.min(this.worldW - 50, x));
        y = Math.max(50, Math.min(this.worldH - 50, y));
        
        // Verificação final de segurança - se ainda estiver muito perto, força distância mínima
        const finalDx = x - player.x;
        const finalDy = y - player.y;
        let finalDist = Math.sqrt(finalDx * finalDx + finalDy * finalDy);
        
        // Se ainda estiver muito perto após clamp, força distância mínima
        if (finalDist < minDistance && finalDist > 0) {
            // Calcula nova posição garantindo distância mínima
            const normalizedDx = finalDx / finalDist;
            const normalizedDy = finalDy / finalDist;
            
            // Tenta spawnar na direção oposta ao player se estiver muito perto
            x = player.x + normalizedDx * minDistance;
            y = player.y + normalizedDy * minDistance;
            
            // Clamp novamente
            x = Math.max(50, Math.min(this.worldW - 50, x));
            y = Math.max(50, Math.min(this.worldH - 50, y));
            
            // Verifica se conseguiu distância mínima após ajuste
            finalDist = Math.sqrt((x - player.x) ** 2 + (y - player.y) ** 2);
            if (finalDist < minDistance) {
                // Se ainda falhou (player muito perto das bordas), spawna no lado oposto do mapa
                const oppositeAngle = Math.atan2(player.y - this.worldH / 2, player.x - this.worldW / 2) + Math.PI;
                x = this.worldW / 2 + Math.cos(oppositeAngle) * (minDistance + 200);
                y = this.worldH / 2 + Math.sin(oppositeAngle) * (minDistance + 200);
                x = Math.max(50, Math.min(this.worldW - 50, x));
                y = Math.max(50, Math.min(this.worldH - 50, y));
            }
        }

        let type = 'basic';
        const roll = Math.random();
        
        // Probabilidades mudam com a dificuldade
        // Tanks e Shooters aparecem mais cedo e com mais frequencia
        if (this.difficulty > 5 && roll < 0.08) type = 'buffer';
        else if (this.difficulty > 3 && roll < 0.1) type = 'kamikaze';
        else if (this.difficulty > 1 && roll < 0.15) type = 'tank';
        else if (this.difficulty > 2 && roll < 0.30) type = 'shooter';
        else if (this.difficulty > 4 && roll < 0.45) type = 'speeder';
        else type = 'basic';

        const enemy = new Enemy(x, y, type, this.difficulty);
        this.enemies.push(enemy);
        
        // Port Scanner: Salva posição de spawn para warning
        if (window.player && window.player.hasPortScanner) {
            const dx = x - window.player.x;
            const dy = y - window.player.y;
            const dist = Math.sqrt(dx*dx + dy*dy);
            // Se spawn está próximo (dentro de 2000px), adiciona warning
            if (dist < 2000) {
                if (!window.player.portScannerWarnings) {
                    window.player.portScannerWarnings = [];
                }
                window.player.portScannerWarnings.push({
                    x: x,
                    y: y,
                    timer: 180, // 3 segundos de warning visual
                    type: type
                });
                // Toca som de aviso se estiver muito próximo (1500px)
                if (dist < 1500 && window.soundManager) {
                    window.soundManager.playKamikazeWarning(); // Reusa som de alerta
                }
            }
        }
    }
}
