class CollisionSystem {
    
    check(player, spawner, lootSystem, particleSystem, textManager, camera, comboSystem, onGameOver, onLevelUp, soundManager) {
        
        // Quantum Entanglement: Reset do sistema de dano compartilhado no início do frame
        if (window.quantumActive && !window.quantumDmgCollected) {
            window.quantumDmgCollected = []; // Lista de danos causados neste frame
        } else if (!window.quantumActive) {
            window.quantumDmgCollected = null;
        }
        
        // Root Access: Seleciona inimigo mais próximo quando ativado
        if (window.rootAccessReady && player.hasRootAccess && !player.controlledEnemy) {
            let closestEnemy = null;
            let minDist = 300; // Alcance máximo de 300px
            spawner.enemies.forEach(e => {
                if (!e.markedForDeletion && e.type !== 'boss' && !e.isConverted) {
                    const dx = e.x - player.x;
                    const dy = e.y - player.y;
                    const dist = Math.sqrt(dx*dx + dy*dy);
                    if (dist < minDist) {
                        minDist = dist;
                        closestEnemy = e;
                    }
                }
            });
            if (closestEnemy) {
                player.controlledEnemy = closestEnemy;
                player.controlTimer = player.controlDuration; // 10s
                closestEnemy.originalColor = closestEnemy.color;
                closestEnemy.color = '#991b1b'; // Vermelho escuro para controlado
                textManager.showDamage(closestEnemy.x, closestEnemy.y, "ROOT ACCESS!", true);
                particleSystem.explode(closestEnemy.x, closestEnemy.y, '#991b1b', 15);
                if (soundManager) soundManager.playOverclock(); // Som similar
                // Cooldown de 90s
                player.controlTimer = -5400; // Negativo para indicar cooldown
            }
            window.rootAccessReady = false;
        }
        
        spawner.enemies.forEach(enemy => {
            // Ignora inimigos convertidos (aliados) na colisão normal
            if (enemy.isConverted) return;
            // Ignora inimigo controlado por Root Access
            if (enemy === player.controlledEnemy) return;
            
            // OTIMIZAÇÃO: Só checa colisão se o inimigo estiver próximo (evita checar inimigos invisíveis)
            const dx = enemy.x - player.x;
            const dy = enemy.y - player.y;
            const distSq = dx*dx + dy*dy;
            const maxCollisionDist = 500; // Só checa colisão dentro de 500px (raio de colisão máximo)
            
            // Se o inimigo está muito longe, pula (economiza processamento e evita bugs)
            if (distSq > maxCollisionDist * maxCollisionDist) {
                return; // Inimigo muito longe, não precisa checar colisão
            }
            
            // --- COLISÃO CORPO A CORPO ---
            if (this.checkCircleCollision(player.x, player.y, player.radius, enemy.x, enemy.y, enemy.size)) {
                
                // MECÂNICA DE DASH (Corrigida)
                if (player.isDashing) {
                    
                    // Buffer Link: Inimigos linkados são invulneráveis ao dash (invulnerableFrames = 999)
                    if (enemy.invulnerableFrames >= 999) {
                        // Inimigo linkado não pode ser morto pelo dash, apenas empurra
                        const dx = player.x - enemy.x;
                        const dy = player.y - enemy.y;
                        const dist = Math.sqrt(dx*dx + dy*dy) || 1;
                        enemy.x += (dx/dist) * 5; // Empurra o inimigo
                        enemy.y += (dy/dist) * 5;
                        return; // Pula este inimigo, não causa dano
                    }
                    
                    // Checa cooldown de hit do Dash (Isso impede o One-Shot no boss)
                    if (enemy.dashHitCooldown <= 0) {
                        
                        let dmg = 999; // Instakill em normais
                        
                        if (enemy.type === 'boss') {
                            dmg = 50; // Dano fixo por hit no dash
                            // Se o player der dash "através" do boss, vai acertar de novo em 15 frames (0.25s)
                            enemy.dashHitCooldown = 15; 
                            
                            // Knockback reverso no player para não ficar preso dentro do boss
                            const dx = player.x - enemy.x;
                            const dy = player.y - enemy.y;
                            player.velX = dx * 2; 
                            player.velY = dy * 2;
                        } else {
                            // Inimigos normais apenas morrem, sem cooldown
                            enemy.dashHitCooldown = 0; 
                        }

                        let dead = enemy.takeDamage(dmg);
                        textManager.showDamage(enemy.x, enemy.y, "CRUSH!", true);
                        particleSystem.explode(enemy.x, enemy.y, '#fff', 15);
                        camera.shake(8);
                        if (soundManager) soundManager.playEnemyExplosion();

                        if (dead) {
                            lootSystem.drop(enemy.x, enemy.y, enemy.xpValue);
                            comboSystem.addKill();
                        }
                    }

                } else {
                    // Player toma dano (verifica i-frames do player também)
                    if (enemy.invulnerableFrames <= 0 && player.invulnerableFrames <= 0) { // Inimigo só bate se não tiver acabado de tomar hit
                        let dmg = enemy.type === 'boss' ? 25 : 8; // Reduzido de 15 para 8 (inimigos normais)
                        
                        // SPEEDER: Menos dano (velocidade compensada com dano menor)
                        if (enemy.type === 'speeder') {
                            dmg = 5; // Reduzido de 8 para 5 (menos letal apesar da velocidade)
                        }
                        
                        // KAMIKAZE: Explosão em área
                        if (enemy.type === 'kamikaze') {
                            dmg = 18; // Reduzido de 25 para 18 (ainda perigoso mas mais justo)
                            // Explosão visual grande
                            particleSystem.explode(enemy.x, enemy.y, '#ff0000', 30);
                            camera.shake(10);
                            if (soundManager) soundManager.playKamikazeExplosion();
                            // Dano em área (afeta inimigos próximos também)
                            spawner.enemies.forEach(e => {
                                if (e !== enemy) {
                                    const dx = e.x - enemy.x;
                                    const dy = e.y - enemy.y;
                                    const dist = Math.sqrt(dx*dx + dy*dy);
                                    if (dist < 100) {
                                        e.takeDamage(15); // Dano em área
                                    }
                                }
                            });
                            // Dropa loot antes de morrer
                            lootSystem.drop(enemy.x, enemy.y, enemy.xpValue);
                            comboSystem.addKill();
                            enemy.markedForDeletion = true; // Kamikaze morre na explosão
                        }
                        
                        if (player.takeDamage(dmg)) {
                            particleSystem.explode(player.x, player.y, '#f00', 10);
                            if (soundManager) soundManager.playPlayerHit();
                            onGameOver();
                        } else {
                            particleSystem.explode(player.x, player.y, '#f00', 3);
                            textManager.showPlayerDamage(player.x, player.y, dmg);
                            camera.shake(5);
                            if (soundManager) soundManager.playPlayerHit();
                            
                            // Knockback forte no player
                            const dx = player.x - enemy.x;
                            const dy = player.y - enemy.y;
                            const dist = Math.sqrt(dx*dx + dy*dy) || 1;
                            player.velX += (dx/dist) * 15;
                            player.velY += (dy/dist) * 15;
                        }
                    }
                }
            }

            // --- DANO DOS ORBITAIS (Incluindo temporários do Fork Bomb) ---
            const allOrbitals = [...player.orbitals, ...(player.temporaryOrbitals || [])];
            for (let orb of allOrbitals) {
                if (this.checkCircleCollision(orb.x, orb.y, orb.size, enemy.x, enemy.y, enemy.size)) {
                    // Buffer Link: Inimigos linkados (invulnerableFrames = 999) não tomam dano de orbitais
                    if (enemy.invulnerableFrames >= 999) {
                        continue; // Pula este inimigo, não causa dano
                    }
                    if (!enemy.invulnerableFrames || enemy.invulnerableFrames <= 0) {
                        
                        let damage = 1 + (player.level * 0.7);
                        damage = Math.floor(damage);
                        
                        // SQL Injection: Chance de crítico x3
                        let isCrit = false;
                        if (player.hasSQLInjection && Math.random() < player.critChance) {
                            damage = Math.floor(damage * 3);
                            isCrit = true;
                        }
                        
                        // Zero-Day Exploit: +50% dano após matar Boss
                        if (player.zeroDayActive) {
                            damage = Math.floor(damage * 1.5);
                        }
                        
                        // BÔNUS DE DANO NO BOSS (x2.5 para orbitais serem efetivos)
                        if (enemy.type === 'boss') {
                            damage = Math.floor(damage * 2.5);
                        }
                        
                        if (player.weaponElement === 'ice') {
                            enemy.applyFreeze(90); 
                        }

                        let dead = enemy.takeDamage(damage);
                        textManager.showDamage(enemy.x, enemy.y, damage, isCrit);
                        
                        // Quantum Entanglement: Coleta dano para compartilhar
                        if (window.quantumActive && window.quantumDmgCollected) {
                            window.quantumDmgCollected.push({
                                dmg: Math.floor(damage * 0.5), // 50% do dano compartilhado
                                sourceEnemy: enemy
                            });
                        }
                        
                        if (dead) {
                            // Zero-Day Exploit: Ativa após matar Boss
                            if (enemy.type === 'boss' && player.hasZeroDay) {
                                player.zeroDayActive = true;
                                player.zeroDayTimer = 900; // 15s
                                textManager.showDamage(player.x, player.y - 50, "ZERO-DAY ACTIVE!", true);
                            }
                            
                            // Carrega Ultimates no kill
                            if (player.hasBlueScreen && player.blueScreenCharge < player.blueScreenMax) {
                                player.blueScreenCharge++;
                            }
                            if (player.hasKernelPanic && player.kernelPanicCharge < player.kernelPanicMax) {
                                player.kernelPanicCharge++;
                            }
                            if (player.hasQuantum && player.quantumCharge < player.quantumMax) {
                                player.quantumCharge++;
                            }
                            
                            // Vírus Spread: DoT em área ao matar
                            if (player.hasVirusSpread) {
                                spawner.enemies.forEach(e => {
                                    if (e !== enemy && !e.markedForDeletion) {
                                        const dx = e.x - enemy.x;
                                        const dy = e.y - enemy.y;
                                        const dist = Math.sqrt(dx*dx + dy*dy);
                                        if (dist < 150) {
                                            // Aplica DoT (5 ticks de 3 dano)
                                            const enemyId = e.id || Math.random();
                                            if (!player.enemyDoT[enemyId]) {
                                                player.enemyDoT[enemyId] = { ticks: 5, damage: 3, timer: 30 }; // 5 ticks, 30 frames entre ticks
                                                particleSystem.explode(e.x, e.y, '#8b5cf6', 5);
                                            }
                                        }
                                    }
                                });
                            }
                            
                            // Fork Bomb: Orbitais temporários por kills
                            if (player.hasForkBomb) {
                                player.forkBombKills++;
                                if (player.forkBombKills >= player.forkBombKillsNeeded) {
                                    player.forkBombKills = 0;
                                    // Adiciona orbital temporário por 10s (600 frames)
                                    player.temporaryOrbitals.push({ 
                                        id: Math.random(), 
                                        size: 8, 
                                        timer: 600,
                                        x: player.x,
                                        y: player.y
                                    });
                                    textManager.showDamage(player.x, player.y - 50, "FORK BOMB!", true);
                                }
                            }
                            
                            // Backdoor Protocol: Chance de converter inimigo
                            if (player.hasBackdoor && Math.random() < 0.15 && enemy.type !== 'boss' && !enemy.isConverted) {
                                // Converte para aliado temporário
                                enemy.isConverted = true;
                                enemy.originalColor = enemy.color;
                                enemy.color = '#00ffff'; // Ciano para aliados
                                enemy.markedForDeletion = false;
                                player.convertedEnemies.push({ enemy: enemy, timer: 600 }); // 10s
                                textManager.showDamage(enemy.x, enemy.y, "CONVERTED!", true);
                                particleSystem.explode(enemy.x, enemy.y, '#0891b2', 15);
                                return; // Não mata, converte
                            }
                            
                            particleSystem.explode(enemy.x, enemy.y, enemy.color, enemy.size);
                            lootSystem.drop(enemy.x, enemy.y, enemy.xpValue || 1);
                            comboSystem.addKill();
                            if (soundManager) soundManager.playEnemyExplosion();
                            // Carrega Overclock
                            if (player.overclockCharge < player.overclockMax) {
                                player.overclockCharge++;
                            }
                        } else {
                            particleSystem.explode(enemy.x, enemy.y, '#fff', 2);
                            // i-frames reduzidos para boss (mais vulnerável), normais para outros
                            enemy.invulnerableFrames = enemy.type === 'boss' ? 4 : 8;
                            
                            // Som de hit (quando acerta mas não mata)
                            if (soundManager) soundManager.playEnemyHit();
                            
                            // Knockback Reduzido (Para evitar que inimigos voem longe demais e não ameacem o player)
                            const pushForce = enemy.type === 'boss' ? 0.1 : (enemy.type === 'tank' ? 1 : 4);
                            const dx = enemy.x - player.x;
                            const dy = enemy.y - player.y;
                            const dist = Math.sqrt(dx*dx + dy*dy) || 1;
                            enemy.x += (dx/dist) * pushForce;
                            enemy.y += (dy/dist) * pushForce;
                        }
                    }
                }
            }
        });

        // --- PROJÉTEIS ---
        for (let i = spawner.projectiles.length - 1; i >= 0; i--) {
            let p = spawner.projectiles[i];

            // SE FOR TIRO DO INIMIGO ACERTANDO PLAYER
            if (p.isEnemy) { 
                if (this.checkCircleCollision(p.x, p.y, p.radius, player.x, player.y, player.radius)) {
                    if (!player.isDashing && player.invulnerableFrames <= 0) {
                        // Firewall Module: Bloqueia projétil
                        if (player.hasFirewall && player.firewallCooldown <= 0 && player.firewallBlocks < 1) {
                            player.firewallBlocks = 1;
                            player.firewallCooldown = 300; // 5 segundos
                            particleSystem.explode(p.x, p.y, '#3b82f6', 8);
                            spawner.projectiles.splice(i, 1);
                            textManager.showDamage(player.x, player.y - 30, "BLOCKED!", true);
                            if (soundManager) soundManager.playClick(); // Som de bloqueio
                            continue; // Próximo projétil
                        }
                        
                        // Proxy Server: Clone absorve 50% do dano de projéteis
                        if (player.proxyActive) {
                            const dmg = 10;
                            const actualDmg = Math.floor(dmg * 0.5); // 50% absorvido pelo clone
                            player.proxyActive = false; // Clone se desfaz após absorver um projétil
                            particleSystem.explode(player.x - 50, player.y - 50, '#64748b', 10);
                            textManager.showDamage(player.x - 50, player.y - 50, "PROXY BLOCK!", true);
                            spawner.projectiles.splice(i, 1);
                            // Player recebe apenas 50% do dano
                            if (actualDmg > 0) {
                                textManager.showPlayerDamage(player.x, player.y, actualDmg);
                                if (soundManager) soundManager.playClick(); // Som de bloqueio
                                
                                // Aplica dano respeitando i-frames e i-frames
                                if (player.takeDamage(actualDmg)) onGameOver();
                            }
                            continue; // Próximo projétil
                        }
                        
                        particleSystem.explode(player.x, player.y, '#ff9900', 5);
                        spawner.projectiles.splice(i, 1);
                        const dmg = 10;
                        textManager.showPlayerDamage(player.x, player.y, dmg);
                        camera.shake(3);
                        if (soundManager) soundManager.playPlayerHit();
                        if (player.takeDamage(dmg)) onGameOver();
                    }
                }
            } 
            // SE FOR TIRO DO PLAYER ACERTANDO INIMIGO (NOVO)
            else {
                let shouldRemove = false;
                // Verifica colisão com TODOS os inimigos
                for (let j = spawner.enemies.length - 1; j >= 0; j--) {
                    let e = spawner.enemies[j];
                    if (this.checkCircleCollision(p.x, p.y, p.radius, e.x, e.y, e.size)) {
                        
                        let dmg = 10 + player.level;
                        
                        // SQL Injection: Chance de crítico em tiros também
                        if (player.hasSQLInjection && Math.random() < player.critChance) {
                            dmg = Math.floor(dmg * 3);
                        }
                        
                        // Zero-Day Exploit: +50% dano
                        if (player.zeroDayActive) {
                            dmg = Math.floor(dmg * 1.5);
                        }
                        
                        // BÔNUS DE DANO NO BOSS (x2 para tiros serem efetivos)
                        if (e.type === 'boss') {
                            dmg = Math.floor(dmg * 2);
                        }
                        let dead = e.takeDamage(dmg);
                        textManager.showDamage(e.x, e.y, dmg, true);
                        particleSystem.explode(e.x, e.y, '#00ffff', 5);

                        if (dead) {
                            // Carrega Ultimates no kill por tiro
                            if (player.hasBlueScreen && player.blueScreenCharge < player.blueScreenMax) {
                                player.blueScreenCharge++;
                            }
                            if (player.hasKernelPanic && player.kernelPanicCharge < player.kernelPanicMax) {
                                player.kernelPanicCharge++;
                            }
                            if (player.hasQuantum && player.quantumCharge < player.quantumMax) {
                                player.quantumCharge++;
                            }
                            
                            // Quantum Entanglement: Coleta dano para compartilhar
                            if (window.quantumActive && window.quantumDmgCollected) {
                                window.quantumDmgCollected.push({
                                    dmg: Math.floor(dmg * 0.5),
                                    sourceEnemy: e
                                });
                            }
                            
                            lootSystem.drop(e.x, e.y, e.xpValue);
                            comboSystem.addKill();
                            if (soundManager) soundManager.playEnemyExplosion();
                            // Carrega Overclock
                            if (player.overclockCharge < player.overclockMax) {
                                player.overclockCharge++;
                            }
                            shouldRemove = true;
                            break; // Um tiro acerta só um inimigo (não perfura)
                        } else {
                            // Quantum Entanglement: Coleta dano mesmo sem matar
                            if (window.quantumActive && window.quantumDmgCollected) {
                                window.quantumDmgCollected.push({
                                    dmg: Math.floor(dmg * 0.5),
                                    sourceEnemy: e
                                });
                            }
                            // Knockback leve
                            e.x += p.vx * 2;
                            e.y += p.vy * 2;
                            
                            // Ricochete durante Overclock
                            if (player.isOverclocked) {
                                // Reflete o tiro em direção aleatória
                                let bounceAngle = Math.atan2(p.vy, p.vx) + (Math.PI / 2) + (Math.random() - 0.5) * Math.PI;
                                p.vx = Math.cos(bounceAngle) * p.speed;
                                p.vy = Math.sin(bounceAngle) * p.speed;
                                // Não remove o tiro, deixa ricochetear
                                shouldRemove = false;
                            } else {
                                shouldRemove = true;
                            }
                            break; // Um tiro acerta só um inimigo (não perfura)
                        }
                    }
                }
                if (shouldRemove) spawner.projectiles.splice(i, 1);
            }
        }
        
        // Quantum Entanglement: Aplica dano compartilhado a todos inimigos após coletar todos os danos
        if (window.quantumActive && window.quantumDmgCollected && window.quantumDmgCollected.length > 0) {
            const totalDmg = window.quantumDmgCollected.reduce((sum, entry) => sum + entry.dmg, 0);
            if (totalDmg > 0) {
                const aliveEnemies = spawner.enemies.filter(e => !e.markedForDeletion && !e.isConverted);
                // Compartilha o dano total entre TODOS inimigos vivos (exceto convertidos)
                aliveEnemies.forEach(e => {
                    const sharedDmg = Math.floor(totalDmg / Math.max(1, aliveEnemies.length));
                    if (sharedDmg > 0 && e.hp > 0) {
                        e.takeDamage(sharedDmg);
                        particleSystem.explode(e.x, e.y, '#ec4899', 3);
                        textManager.showDamage(e.x, e.y, sharedDmg, false);
                    }
                });
            }
            window.quantumDmgCollected = []; // Reset para próximo frame
        }

        // --- LOOT ---
        // Pequena otimização: Só checa colisão se a orb estiver "se mexendo" (atraída) ou muito perto
        for (let i = lootSystem.orbs.length - 1; i >= 0; i--) {
            let orb = lootSystem.orbs[i];
            // Distancia squared check para performance
            const dx = player.x - orb.x;
            const dy = player.y - orb.y;
            const distSq = dx*dx + dy*dy;
            
            // Raio de coleta 25px
            if (distSq < 625) { 
                lootSystem.orbs.splice(i, 1);
                player.gainXp(orb.value, onLevelUp);
                // Som de XP pickup (apenas para orbs valiosos para não spam)
                if (orb.value > 1 && soundManager) {
                    soundManager.playXpPickup();
                }
            }
        }
    }

    checkCircleCollision(x1, y1, r1, x2, y2, r2) {
        const dx = x1 - x2;
        const dy = y1 - y2;
        const radSum = r1 + r2;
        return (dx*dx + dy*dy) < radSum * radSum;
    }
}
