// DOM Elements (Cached)
const hud = document.getElementById('hud');
const hudLevel = document.getElementById('hud-level');
const hudScore = document.getElementById('hud-score');
const hudXpFill = document.getElementById('hud-xp-fill');
const hudDash = document.getElementById('hud-dash');
const hudSkills = document.getElementById('hud-skills');
const hudBossTimer = document.getElementById('hud-boss-timer');
const bossCountdown = document.getElementById('boss-countdown');
const minimapCanvas = document.getElementById('minimap-canvas');
const minimapCtx = minimapCanvas.getContext('2d');

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const startScreen = document.getElementById('start-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const upgradeScreen = document.getElementById('upgrade-screen');
const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');
const finalLevelSpan = document.getElementById('final-level');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// Tamanho do mundo (dinâmico - aumenta com o tempo)
let WORLD_WIDTH = 3000;
let WORLD_HEIGHT = 3000;
const WORLD_BASE_SIZE = 3000; // Tamanho inicial
const WORLD_EXPANSION_RATE = 200; // Aumenta 200px a cada expansão
const WORLD_EXPANSION_INTERVAL = 1800; // A cada 30 segundos (1800 frames)
let worldExpansionTimer = 0;

let isGameRunning = false;
let isPaused = false;

// High Score (Persistente)
let highScore = parseInt(localStorage.getItem('syntax-highscore') || '0');

// Controle de som de boss warning
let lastBossWarningSecond = -1;

// Instances
let input = new InputHandler();
let camera = new Camera(canvas.width, canvas.height, WORLD_WIDTH, WORLD_HEIGHT);
let background = new Background(WORLD_WIDTH, WORLD_HEIGHT);
let player = new Player(WORLD_WIDTH / 2, WORLD_HEIGHT / 2, WORLD_WIDTH, WORLD_HEIGHT);
let lootSystem = new LootSystem();
let spawner = new Spawner(WORLD_WIDTH, WORLD_HEIGHT);
let particleSystem = new ParticleSystem();
let collision = new CollisionSystem();
let textManager = new TextManager();
let comboSystem = new ComboSystem();
let garbageCollector = new GarbageCollector(WORLD_WIDTH, WORLD_HEIGHT);
let soundManager = new SoundManager(); // Init Audio
window.soundManager = soundManager; // Torna global para UpgradeSystem acessar
let upgradeSystem;

function triggerLevelUp() {
    console.log('triggerLevelUp chamado!');
    if (soundManager) soundManager.playLevelUp();
    isPaused = true;
    console.log('upgradeSystem:', upgradeSystem);
    console.log(`Upgrades pendentes: ${player.pendingUpgrades}`);
    upgradeSystem.showOptions();
}

// Torna a função global para o player poder chamá-la
window.triggerLevelUp = triggerLevelUp;

function resumeGame() {
    isPaused = false;
}

upgradeSystem = new UpgradeSystem(player, resumeGame);

function startGame() {
    soundManager.resume(); // Unlock Audio Context
    startScreen.classList.add('hidden');
    gameOverScreen.classList.add('hidden');
    upgradeScreen.classList.add('hidden');
    hud.classList.remove('hidden'); // Show HUD
    resetGame();
    isGameRunning = true;
    isPaused = false;
}

function handleGameOver() {
    if (!isGameRunning) return;
    isGameRunning = false;
    hud.classList.add('hidden');

    // Atualiza High Score
    if (player.score > highScore) {
        highScore = player.score;
        localStorage.setItem('syntax-highscore', highScore);
    }

    // Mostra no Game Over
    let statsDiv = document.querySelector('.final-stats');
    if (statsDiv) {
        statsDiv.innerHTML = `
            <div class="stat-box"><span class="label">LEVEL</span><span class="value">${player.level}</span></div>
            <div class="stat-box"><span class="label">SCORE</span><span class="value">${Math.floor(player.score)}</span></div>
            <div class="stat-box"><span class="label">HIGH SCORE</span><span class="value" style="color:#ffd43b">${Math.floor(highScore)}</span></div>
        `;
    } else {
        // Fallback se não encontrar o elemento
        finalLevelSpan.innerText = player.level;
    }

    gameOverScreen.classList.remove('hidden');
}

function resetGame() {
    // Reset tamanho do mundo
    WORLD_WIDTH = WORLD_BASE_SIZE;
    WORLD_HEIGHT = WORLD_BASE_SIZE;
    worldExpansionTimer = 0;

    player = new Player(WORLD_WIDTH / 2, WORLD_HEIGHT / 2, WORLD_WIDTH, WORLD_HEIGHT);
    lootSystem = new LootSystem();
    spawner = new Spawner(WORLD_WIDTH, WORLD_HEIGHT);
    particleSystem = new ParticleSystem();
    textManager = new TextManager();
    comboSystem = new ComboSystem();
    garbageCollector = new GarbageCollector(WORLD_WIDTH, WORLD_HEIGHT);
    camera = new Camera(canvas.width, canvas.height, WORLD_WIDTH, WORLD_HEIGHT);
    background = new Background(WORLD_WIDTH, WORLD_HEIGHT);
    upgradeSystem = new UpgradeSystem(player, resumeGame);
    console.log('Jogo resetado. UpgradeSystem criado com', upgradeSystem.options.length, 'opções');

    // Reset HUD visuals
    hudLevel.innerText = '1';
    hudScore.innerText = '0';
    hudXpFill.style.width = '0%';
    hudDash.classList.add('ready');
    hudBossTimer.classList.add('hidden');
}

function expandWorld() {
    // Aumenta o tamanho do mundo
    WORLD_WIDTH += WORLD_EXPANSION_RATE;
    WORLD_HEIGHT += WORLD_EXPANSION_RATE;

    // Atualiza todos os sistemas dependentes
    camera.worldWidth = WORLD_WIDTH;
    camera.worldHeight = WORLD_HEIGHT;
    background.updateSize(WORLD_WIDTH, WORLD_HEIGHT);
    spawner.updateSize(WORLD_WIDTH, WORLD_HEIGHT);
    player.worldW = WORLD_WIDTH;
    player.worldH = WORLD_HEIGHT;
    garbageCollector.worldW = WORLD_WIDTH;
    garbageCollector.worldH = WORLD_HEIGHT;

    // Efeito visual de expansão
    textManager.showDamage(player.x, player.y - 150, "WORLD EXPANDING...", true);
    camera.shake(15);

    // Partículas de expansão nas bordas (visual de expansão)
    for (let i = 0; i < 30; i++) {
        const side = Math.floor(Math.random() * 4);
        let x, y;
        switch (side) {
            case 0: // Top
                x = Math.random() * WORLD_WIDTH;
                y = Math.random() * 100; // Próximo da borda superior
                break;
            case 1: // Right
                x = WORLD_WIDTH - Math.random() * 100; // Próximo da borda direita
                y = Math.random() * WORLD_HEIGHT;
                break;
            case 2: // Bottom
                x = Math.random() * WORLD_WIDTH;
                y = WORLD_HEIGHT - Math.random() * 100; // Próximo da borda inferior
                break;
            case 3: // Left
                x = Math.random() * 100; // Próximo da borda esquerda
                y = Math.random() * WORLD_HEIGHT;
                break;
        }
        particleSystem.explode(x, y, '#00ffff', 8);
    }

    // Som de expansão (usando som existente)
    if (soundManager) {
        soundManager.playDataBreach(); // Usa som similar
    }

    console.log(`Mundo expandido! Novo tamanho: ${WORLD_WIDTH}x${WORLD_HEIGHT}`);
}

function gameLoop() {
    // Fill background with dark color (though background.draw covers it, good safeguard)
    ctx.fillStyle = '#050a10';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (isGameRunning) {
        if (!isPaused) {
            player.update(input, camera, soundManager); // Passa soundManager
            player.autoShoot(spawner.enemies, spawner.projectiles, soundManager); // Tiro automático
            player.droneShoot(spawner.enemies, spawner.projectiles, soundManager); // Drones atiram
            camera.update(player.x, player.y);
            spawner.update(player);
            garbageCollector.update();

            // Colisão com Garbage Collector (respeita i-frames)
            if (garbageCollector.checkCollision(player) && !player.isDashing && player.invulnerableFrames <= 0) {
                const dmg = 30;
                if (player.takeDamage(dmg)) {
                    if (soundManager) soundManager.playPlayerHit();
                    handleGameOver();
                } else {
                    particleSystem.explode(player.x, player.y, '#ff0000', 10);
                    textManager.showPlayerDamage(player.x, player.y, dmg);
                    camera.shake(8);
                    if (soundManager) soundManager.playPlayerHit();
                }
            }

            // Expansão do Mundo
            worldExpansionTimer++;
            if (worldExpansionTimer >= WORLD_EXPANSION_INTERVAL) {
                expandWorld();
                worldExpansionTimer = 0;
            }

            // Spawn de Cache manual no main loop para acesso fácil ao World Size
            // A cada ~40 segundos (2400 frames), mas só se não houver cache ativo
            if (spawner.timer > 0 && spawner.timer % 2400 === 0 && (!lootSystem.caches || lootSystem.caches.length === 0)) {
                // Verifica se o método existe (proteção contra cache do navegador)
                if (typeof lootSystem.spawnCache === 'function') {
                    let loc = lootSystem.spawnCache(player, WORLD_WIDTH, WORLD_HEIGHT);
                    textManager.showDamage(player.x, player.y - 100, t('msg.databreach'), true);
                    if (soundManager) soundManager.playDataBreach();
                }
            }

            // Passando 'spawner' e outros sistemas para o lootSystem
            lootSystem.update(player, spawner, triggerLevelUp, particleSystem, textManager);
            particleSystem.update();
            textManager.update();
            comboSystem.update();

            // Processa DoT do Vírus Spread
            if (player.hasVirusSpread && Object.keys(player.enemyDoT).length > 0) {
                for (let enemyId in player.enemyDoT) {
                    const dot = player.enemyDoT[enemyId];
                    dot.timer--;
                    if (dot.timer <= 0 && dot.ticks > 0) {
                        // Aplica dano em todos os inimigos
                        spawner.enemies.forEach(e => {
                            const eId = e.id || Math.random().toString();
                            if (eId === enemyId && !e.markedForDeletion) {
                                e.takeDamage(dot.damage);
                                particleSystem.explode(e.x, e.y, '#8b5cf6', 3);
                                textManager.showDamage(e.x, e.y, dot.damage, false);
                            }
                        });
                        dot.ticks--;
                        dot.timer = 30; // Reset timer para próximo tick
                    }
                    if (dot.ticks <= 0) {
                        delete player.enemyDoT[enemyId];
                    }
                }
            }

            // Atualiza orbitais temporários do Fork Bomb
            if (player.temporaryOrbitals && player.temporaryOrbitals.length > 0) {
                for (let i = player.temporaryOrbitals.length - 1; i >= 0; i--) {
                    const orb = player.temporaryOrbitals[i];
                    orb.timer--;
                    if (orb.timer <= 0) {
                        player.temporaryOrbitals.splice(i, 1);
                    }
                }
            }

            // Time Warp: Slow em inimigos próximos (atualizado no enemy.js, só gerencia timer aqui)
            if (window.timeWarpActive) {
                window.timeWarpTimer--;
                if (window.timeWarpTimer <= 0) {
                    window.timeWarpActive = false;
                    window.timeWarpTimer = 0;
                }
            }

            // Brute Force: Onda de choque
            if (window.bruteForceActive) {
                // Inicializa efeito visual e causa dano no primeiro frame
                if (!window.bruteForceWave) {
                    window.bruteForceWave = {
                        radius: 0,
                        maxRadius: 300,
                        alpha: 1.0
                    };
                    // Efeito de explosão no player
                    camera.shake(10);
                    particleSystem.explode(player.x, player.y, '#dc2626', 20);

                    // CAUSA DANO NO PRIMEIRO FRAME (quando a onda é criada)
                    spawner.enemies.forEach(e => {
                        if (!e.markedForDeletion) {
                            const dx = e.x - player.x;
                            const dy = e.y - player.y;
                            const dist = Math.sqrt(dx * dx + dy * dy);
                            if (dist < 300) {
                                // Causa dano
                                const dmg = 30 + player.level;
                                const dead = e.takeDamage(dmg);
                                particleSystem.explode(e.x, e.y, '#dc2626', 8);
                                textManager.showDamage(e.x, e.y, dmg, true);

                                if (dead) {
                                    lootSystem.drop(e.x, e.y, e.xpValue || 1);
                                    comboSystem.addKill();
                                    if (soundManager) soundManager.playEnemyExplosion();
                                    // Carrega Ultimates
                                    if (player.hasBlueScreen && player.blueScreenCharge < player.blueScreenMax) {
                                        player.blueScreenCharge++;
                                    }
                                    if (player.hasKernelPanic && player.kernelPanicCharge < player.kernelPanicMax) {
                                        player.kernelPanicCharge++;
                                    }
                                    if (player.hasQuantum && player.quantumCharge < player.quantumMax) {
                                        player.quantumCharge++;
                                    }
                                }
                            }
                        }
                    });
                }

                // Atualiza onda visual (expande)
                if (window.bruteForceWave) {
                    window.bruteForceWave.radius += 15;
                    window.bruteForceWave.alpha = 1.0 - (window.bruteForceWave.radius / window.bruteForceWave.maxRadius);

                    // Empurra inimigos durante toda a duração
                    spawner.enemies.forEach(e => {
                        if (!e.markedForDeletion) {
                            const dx = e.x - player.x;
                            const dy = e.y - player.y;
                            const dist = Math.sqrt(dx * dx + dy * dy);
                            if (dist < 300 && dist > 0) {
                                // Empurra inimigos
                                const pushForce = (300 - dist) / 300 * 10;
                                e.x += (dx / dist) * pushForce;
                                e.y += (dy / dist) * pushForce;
                            }
                        }
                    });
                }

                window.bruteForceTimer--;
                if (window.bruteForceTimer <= 0) {
                    window.bruteForceActive = false;
                    window.bruteForceWave = null; // Remove efeito visual
                }
            }

            // Blue Screen: Congela todos inimigos
            if (window.blueScreenActive) {
                window.blueScreenTimer--;
                spawner.enemies.forEach(e => {
                    if (!e.markedForDeletion) {
                        e.applyFreeze(999); // Freeze máximo durante duração
                        particleSystem.explode(e.x, e.y, '#2563eb', 5);
                    }
                });
                if (window.blueScreenTimer <= 0) {
                    window.blueScreenActive = false;
                }
            }

            // Kernel Panic: Dano massivo em todos
            if (window.kernelPanicActive) {
                spawner.enemies.forEach(e => {
                    if (!e.markedForDeletion) {
                        const dmg = 50 + player.level * 2;
                        const dead = e.takeDamage(dmg);
                        particleSystem.explode(e.x, e.y, '#ef4444', 15);
                        textManager.showDamage(e.x, e.y, dmg, true);
                        if (dead) {
                            lootSystem.drop(e.x, e.y, e.xpValue || 1);
                            comboSystem.addKill();
                            if (soundManager) soundManager.playEnemyExplosion();
                        }
                    }
                });
                window.kernelPanicActive = false; // Uma vez só
            }

            // Quantum Entanglement: Dano compartilhado
            if (window.quantumActive) {
                window.quantumTimer--;
                // Processado no collision.js quando inimigo toma dano
                if (window.quantumTimer <= 0) {
                    window.quantumActive = false;
                }
            }

            // Backdoor Protocol: Update inimigos convertidos
            if (player.convertedEnemies && player.convertedEnemies.length > 0) {
                for (let i = player.convertedEnemies.length - 1; i >= 0; i--) {
                    const conv = player.convertedEnemies[i];
                    if (!conv.enemy || conv.enemy.markedForDeletion) {
                        player.convertedEnemies.splice(i, 1);
                        continue;
                    }
                    conv.timer--;
                    if (conv.timer <= 0) {
                        // Restaura cor original
                        if (conv.enemy.originalColor) {
                            conv.enemy.color = conv.enemy.originalColor;
                            conv.enemy.isConverted = false;
                        }
                        player.convertedEnemies.splice(i, 1);
                    } else {
                        // Inimigo convertido ataca outros inimigos
                        const converted = conv.enemy;
                        spawner.enemies.forEach(e => {
                            if (e !== converted && e.type !== 'boss' && !e.markedForDeletion && !e.isConverted) {
                                const dx = e.x - converted.x;
                                const dy = e.y - converted.y;
                                const dist = Math.sqrt(dx * dx + dy * dy);
                                if (dist < 250) {
                                    // Move em direção ao inimigo
                                    if (dist > 0) {
                                        converted.x += (dx / dist) * converted.speed * 1.5;
                                        converted.y += (dy / dist) * converted.speed * 1.5;
                                    }
                                    // Causa dano por colisão
                                    if (dist < converted.size + e.size) {
                                        const dmg = 5 + player.level;
                                        e.takeDamage(dmg);
                                        particleSystem.explode(e.x, e.y, '#00ffff', 5);
                                        textManager.showDamage(e.x, e.y, dmg, false);
                                    }
                                }
                            }
                        });
                    }
                }
            }

            // Root Access: Controla inimigo
            if (player.controlledEnemy && player.controlTimer > 0 && !player.controlledEnemy.markedForDeletion) {
                // Move inimigo controlado para atacar outros inimigos
                const controlled = player.controlledEnemy;
                let target = null;
                let minDist = 10000;
                spawner.enemies.forEach(e => {
                    if (e !== controlled && !e.markedForDeletion && e.type !== 'boss' && !e.isConverted) {
                        const dx = e.x - controlled.x;
                        const dy = e.y - controlled.y;
                        const dist = Math.sqrt(dx * dx + dy * dy);
                        if (dist < minDist) {
                            minDist = dist;
                            target = e;
                        }
                    }
                });
                if (target) {
                    const dx = target.x - controlled.x;
                    const dy = target.y - controlled.y;
                    const dist = Math.sqrt(dx * dx + dy * dy) || 1;
                    controlled.x += (dx / dist) * controlled.speed * 2; // Move mais rápido
                    controlled.y += (dy / dist) * controlled.speed * 2;

                    // Causa dano por colisão
                    if (dist < controlled.size + target.size) {
                        const dmg = 10 + player.level;
                        target.takeDamage(dmg);
                        particleSystem.explode(target.x, target.y, '#991b1b', 5);
                        textManager.showDamage(target.x, target.y, dmg, false);
                    }
                }
            } else if (player.controlledEnemy && (player.controlTimer <= 0 || player.controlledEnemy.markedForDeletion)) {
                // Remove controle se timer acabou ou inimigo morreu
                if (player.controlledEnemy.originalColor) {
                    player.controlledEnemy.color = player.controlledEnemy.originalColor;
                }
                player.controlledEnemy = null;
            }

            // Firewall: Reset blocks
            if (player.firewallBlocks > 0 && player.firewallCooldown <= 0) {
                player.firewallBlocks = 0;
            }

            // Packet Sniffer: Revela spawns no minimap (uma vez ao ativar)
            if (player.hasPacketSniffer && player.snifferActive && !player.snifferRevealed) {
                player.snifferRevealed = true; // Marca como revelado para não repetir
                // Revela próximos spawns potenciais (posições aleatórias dentro de 1500px)
                if (!player.revealedSpawns) {
                    player.revealedSpawns = [];
                }
                // Adiciona 5 posições potenciais de spawn
                for (let i = 0; i < 5; i++) {
                    const angle = Math.random() * Math.PI * 2;
                    const dist = 1200 + Math.random() * 400;
                    const predX = player.x + Math.cos(angle) * dist;
                    const predY = player.y + Math.sin(angle) * dist;
                    player.revealedSpawns.push({
                        x: Math.max(50, Math.min(predX, WORLD_WIDTH - 50)),
                        y: Math.max(50, Math.min(predY, WORLD_HEIGHT - 50)),
                        timer: 300 // Mostra por 5 segundos
                    });
                }
            }

            // Limpa spawns expirados do Packet Sniffer
            if (player.revealedSpawns) {
                player.revealedSpawns = player.revealedSpawns.filter(s => {
                    s.timer--;
                    return s.timer > 0;
                });
            }

            // Reset flag quando Packet Sniffer termina
            if (!player.snifferActive && player.snifferRevealed) {
                player.snifferRevealed = false;
            }

            // Port Scanner: Update warnings de spawn
            if (player.hasPortScanner && player.portScannerWarnings && player.portScannerWarnings.length > 0) {
                for (let i = player.portScannerWarnings.length - 1; i >= 0; i--) {
                    const warning = player.portScannerWarnings[i];
                    warning.timer--;
                    if (warning.timer <= 0) {
                        player.portScannerWarnings.splice(i, 1);
                    }
                }
            }

            collision.check(player, spawner, lootSystem, particleSystem, textManager, camera, comboSystem, handleGameOver, triggerLevelUp, soundManager);

            // Update HUD values
            updateHUD();
        }
    }

    // DRAW WORLD
    ctx.save();
    ctx.translate(-camera.x, -camera.y);

    background.draw(ctx, camera);
    lootSystem.draw(ctx);
    garbageCollector.draw(ctx, camera); // Parede de laser
    spawner.draw(ctx);

    // Debug Mode: Desenha barras de HP sobre inimigos
    if (player.hasDebugMode && isGameRunning && !isPaused) {
        spawner.enemies.forEach(enemy => {
            if (!enemy.markedForDeletion && enemy.maxHp) {
                const hpPct = (enemy.hp || 0) / enemy.maxHp;
                const barWidth = enemy.size * 2;
                const barHeight = 4;
                const barX = enemy.x - barWidth / 2;
                const barY = enemy.y - enemy.size - 10;

                // Fundo da barra
                ctx.fillStyle = '#333';
                ctx.fillRect(barX, barY, barWidth, barHeight);

                // HP atual
                ctx.fillStyle = hpPct > 0.5 ? '#00ff00' : (hpPct > 0.25 ? '#ffaa00' : '#ff0000');
                ctx.fillRect(barX, barY, barWidth * hpPct, barHeight);

                // Borda
                ctx.strokeStyle = '#000';
                ctx.lineWidth = 1;
                ctx.strokeRect(barX, barY, barWidth, barHeight);
            }
        });
    }

    // Brute Force: Desenha onda de choque visual
    if (window.bruteForceActive && window.bruteForceWave) {
        ctx.save();
        ctx.globalAlpha = window.bruteForceWave.alpha * 0.8;

        // Onda externa (vermelha escura)
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(player.x, player.y, window.bruteForceWave.radius, 0, Math.PI * 2);
        ctx.stroke();

        // Onda interna (vermelha clara)
        ctx.strokeStyle = '#ff4444';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(player.x, player.y, window.bruteForceWave.radius * 0.7, 0, Math.PI * 2);
        ctx.stroke();

        // Brilho central
        ctx.fillStyle = '#dc2626';
        ctx.shadowBlur = 30;
        ctx.shadowColor = '#dc2626';
        ctx.beginPath();
        ctx.arc(player.x, player.y, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        ctx.globalAlpha = 1.0;
        ctx.restore();
    }

    particleSystem.draw(ctx);
    player.draw(ctx);
    textManager.draw(ctx);

    ctx.restore();

    // NOTE: HUD is now DOM-based, no need to draw here, except specific canvas elements like minimap
    if (isGameRunning) {
        drawMinimap();
    }

    requestAnimationFrame(gameLoop);
}

function updateHUD() {
    // Stats
    hudLevel.innerText = player.level;

    // XP Bar
    let xpPct = (player.xp / player.xpToNextLevel) * 100;
    if (xpPct > 100) xpPct = 100;
    hudXpFill.style.width = `${xpPct}%`;

    // Dash
    if (player.dashCooldown <= 0) {
        hudDash.innerText = t('hud.dashReady');
        hudDash.classList.add('ready');
        hudDash.style.opacity = 1;
    } else {
        hudDash.innerText = t('hud.dashRecharging');
        hudDash.classList.remove('ready');
        hudDash.style.opacity = 0.5;
    }

    // Mobile Dash Button Update
    const mobileDashBtn = document.getElementById('btn-dash');
    if (mobileDashBtn) {
        if (player.dashCooldown <= 0) {
            mobileDashBtn.classList.remove('on-cooldown');
        } else {
            mobileDashBtn.classList.add('on-cooldown');
        }
    }

    // Boss Warning Logic
    let bossTimeLeft = Math.max(0, spawner.bossInterval - spawner.bossTimer);
    let sec = Math.ceil(bossTimeLeft / 60);

    // Só mostra se faltar 5 segundos ou menos (e boss ainda não spawnou)
    // Verifica se já existe um boss vivo para não mostrar o aviso
    const bossExists = spawner.enemies.some(e => e.type === 'boss');

    if (sec <= 5 && sec > 0 && !bossExists) {
        hudBossTimer.classList.remove('hidden');
        hudBossTimer.innerHTML = `${t('boss.warning')} <br><span style="font-size:0.8em; display:block; margin-top:5px">${t('boss.approaching')} ${sec}s</span>`;
        // Toca som apenas uma vez por segundo
        if (sec !== lastBossWarningSecond && (sec === 5 || sec === 3 || sec === 1)) {
            if (soundManager) soundManager.playBossWarning();
            lastBossWarningSecond = sec;
        }
    } else {
        hudBossTimer.classList.add('hidden');
        lastBossWarningSecond = -1; // Reset quando não está mostrando
    }

    // Score
    hudScore.innerText = player.score;

    updateSkillsHUD();
    updateMobileActionIcons();
}

function updateMobileActionIcons() {
    const iconContainers = document.querySelectorAll('.btn-icon[data-icon]');
    iconContainers.forEach(container => {
        if (container.children.length === 0) {
            const iconKey = container.getAttribute('data-icon');
            if (ICONS[iconKey]) {
                container.innerHTML = ICONS[iconKey];
            }
        }
    });
}

function updateSkillsHUD() {
    const skills = [
        { id: 'dash', key: 'SPACE', active: true, cooldown: player.dashCooldown, max: player.dashMaxCooldown || 90, color: '#4dadf7', icon: 'triangle' },
        { id: 'bruteforce', key: 'Q', active: player.hasBruteForce, cooldown: player.bruteForceCooldown, max: player.bruteForceMaxCooldown || 1800, color: '#dc2626', icon: 'hexagon' },
        { id: 'root', key: 'E', active: player.hasRootAccess, cooldown: player.controlTimer < 0 ? Math.abs(player.controlTimer) : 0, max: 5400, color: '#a855f7', icon: 'square' },
        { id: 'overclock', key: 'R', active: true, charge: player.isOverclocked ? 0 : player.overclockCharge, max: player.overclockMax || 100, color: '#ffd43b', icon: 'circle' },
        { id: 'bluescreen', key: 'T', active: player.hasBlueScreen, charge: player.blueScreenCharge, max: player.blueScreenMax || 50, color: '#2563eb', icon: 'circle' },
        { id: 'kernelpanic', key: 'Y', active: player.hasKernelPanic, charge: player.kernelPanicCharge, max: player.kernelPanicMax || 50, color: '#ef4444', icon: 'square' },
        { id: 'quantum', key: 'U', active: player.hasQuantum, charge: player.quantumCharge, max: player.quantumMax || 75, color: '#ec4899', icon: 'hexagon' }
    ];

    skills.forEach(skill => {
        let slot = document.getElementById(`skill-${skill.id}`);
        const mobileBtn = document.getElementById(skill.id === 'dash' ? 'btn-dash' : `btn-${skill.key.toLowerCase()}`);

        if (skill.active) {
            // Unhide/Unlock mobile button
            if (mobileBtn) {
                mobileBtn.classList.remove('locked');
            }

            if (!slot) {
                slot = document.createElement('div');
                slot.id = `skill-${skill.id}`;
                slot.className = 'skill-slot';
                slot.innerHTML = `
                    <div class="skill-key">${skill.key}</div>
                    <div class="skill-icon" style="color: ${skill.color}">
                        ${ICONS[skill.id] || ''}
                    </div>
                    <div class="skill-cooldown-overlay"></div>
                    <div class="charge-bar"><div class="charge-fill"></div></div>
                `;
                hudSkills.appendChild(slot);
            }

            // Update Cooldown State
            const isCooldown = (skill.cooldown > 0);
            const isCharge = (skill.charge !== undefined);

            // Skill Slot (Desktop HUD)
            const overlay = slot.querySelector('.skill-cooldown-overlay');
            const fill = slot.querySelector('.charge-fill');

            // Mobile Button Cooldown/Charge Visuals
            const mobileOverlay = mobileBtn ? mobileBtn.querySelector('.btn-cooldown-overlay') : null;
            const mobileFill = mobileBtn ? mobileBtn.querySelector('.btn-charge-fill') : null;

            if (isCooldown) {
                // Desktop Slot
                slot.classList.add('on-cooldown');
                slot.classList.remove('ready');
                const pct = (skill.cooldown / skill.max) * 100;
                overlay.style.height = `${pct}%`;
                if (fill) fill.style.width = '0%';

                // Mobile Button
                if (mobileBtn) {
                    mobileBtn.classList.add('on-cooldown');
                    mobileBtn.classList.remove('ready');
                    if (mobileOverlay) mobileOverlay.style.height = `${pct}%`;
                    if (mobileFill) mobileFill.style.width = '0%';
                }
            } else if (isCharge) {
                // Charge Logic
                const pct = (skill.charge / skill.max) * 100;
                const isReady = pct >= 100;

                // Desktop Slot
                if (fill) fill.style.width = `${Math.min(100, pct)}%`;
                overlay.style.height = '0%';

                if (isReady) {
                    if (!slot.classList.contains('ready')) {
                        slot.classList.add('ready');
                        slot.classList.remove('on-cooldown');
                    }
                } else {
                    slot.classList.add('on-cooldown');
                    slot.classList.remove('ready');
                }

                // Mobile Button
                if (mobileBtn) {
                    if (mobileFill) mobileFill.style.width = `${Math.min(100, pct)}%`;
                    if (mobileOverlay) mobileOverlay.style.height = '0%';
                    if (isReady) {
                        mobileBtn.classList.add('ready');
                        mobileBtn.classList.remove('on-cooldown');
                    } else {
                        mobileBtn.classList.add('on-cooldown');
                        mobileBtn.classList.remove('ready');
                    }
                }
            } else {
                // Ready Logic
                slot.classList.remove('on-cooldown');
                if (!slot.classList.contains('ready')) {
                    slot.classList.add('ready');
                }
                overlay.style.height = '0%';

                if (mobileBtn) {
                    mobileBtn.classList.remove('on-cooldown');
                    mobileBtn.classList.add('ready');
                    if (mobileOverlay) mobileOverlay.style.height = '0%';
                }
            }
        } else {
            if (slot) slot.remove();
            if (mobileBtn && skill.id !== 'dash' && skill.id !== 'overclock') {
                mobileBtn.classList.add('locked');
            }
        }
    });
}

function drawMinimap() {
    // Clear Minimap
    minimapCtx.fillStyle = '#000';
    minimapCtx.fillRect(0, 0, minimapCanvas.width, minimapCanvas.height);

    const scaleX = minimapCanvas.width / WORLD_WIDTH;
    const scaleY = minimapCanvas.height / WORLD_HEIGHT;

    // Packet Sniffer: Mostra spawns revelados
    if (player.hasPacketSniffer && player.snifferActive && player.revealedSpawns) {
        player.revealedSpawns.forEach(spawn => {
            spawn.timer--;
            if (spawn.timer > 0) {
                minimapCtx.fillStyle = '#00ffff'; // Cyan para spawns previstos
                minimapCtx.globalAlpha = 0.6;
                minimapCtx.beginPath();
                minimapCtx.arc(spawn.x * scaleX, spawn.y * scaleY, 3, 0, Math.PI * 2);
                minimapCtx.fill();
                minimapCtx.strokeStyle = '#00ffff';
                minimapCtx.lineWidth = 1;
                minimapCtx.stroke();
                minimapCtx.globalAlpha = 1.0;
            }
        });
        // Limpa spawns expirados
        player.revealedSpawns = player.revealedSpawns.filter(s => s.timer > 0);
    }

    // Port Scanner: Desenha warnings de spawn próximo
    if (player.hasPortScanner && player.portScannerWarnings && player.portScannerWarnings.length > 0) {
        player.portScannerWarnings.forEach(warning => {
            minimapCtx.fillStyle = '#ffff00'; // Amarelo para warnings
            minimapCtx.globalAlpha = 0.8;
            minimapCtx.beginPath();
            minimapCtx.arc(warning.x * scaleX, warning.y * scaleY, 4, 0, Math.PI * 2);
            minimapCtx.fill();
            // Anel pulsante
            const pulse = 1.0 + Math.sin(Date.now() * 0.01) * 0.3;
            minimapCtx.strokeStyle = '#ffff00';
            minimapCtx.lineWidth = 2;
            minimapCtx.beginPath();
            minimapCtx.arc(warning.x * scaleX, warning.y * scaleY, 4 * pulse, 0, Math.PI * 2);
            minimapCtx.stroke();
            minimapCtx.globalAlpha = 1.0;
        });
    }

    // Entities
    // Enemies
    spawner.enemies.forEach(e => {
        if (e.type === 'boss') {
            minimapCtx.fillStyle = '#ff00ff';
            minimapCtx.fillRect(e.x * scaleX - 2, e.y * scaleY - 2, 4, 4);
        } else {
            minimapCtx.fillStyle = '#ff2a2a';
            minimapCtx.fillRect(e.x * scaleX, e.y * scaleY, 2, 2);
        }
    });

    // Desenha Caches no Minimap (Importante!)
    if (lootSystem.caches && lootSystem.caches.length > 0) {
        lootSystem.caches.forEach(c => {
            minimapCtx.fillStyle = '#00ff00'; // Verde brilhante
            minimapCtx.beginPath();
            minimapCtx.arc(c.x * scaleX, c.y * scaleY, 4, 0, Math.PI * 2);
            minimapCtx.fill();
            // Anel pulsante no minimap
            minimapCtx.strokeStyle = '#fff';
            minimapCtx.lineWidth = 1;
            minimapCtx.stroke();
        });
    }

    // Player
    minimapCtx.fillStyle = '#00f0ff';
    minimapCtx.beginPath();
    minimapCtx.arc(player.x * scaleX, player.y * scaleY, 3, 0, Math.PI * 2);
    minimapCtx.fill();
}

// Codex Elements
const codexScreen = document.getElementById('codex-screen');
const codexBtn = document.getElementById('codex-btn');
const closeCodexBtn = document.getElementById('close-codex-btn');
const tabBtns = document.querySelectorAll('.tab-btn');
const codexContents = document.querySelectorAll('.codex-content');

function openCodex() {
    startScreen.classList.add('hidden');
    codexScreen.classList.remove('hidden');
}

function closeCodex() {
    codexScreen.classList.add('hidden');
    startScreen.classList.remove('hidden');
}

// Function to handle tab switching
function switchTab(e) {
    const targetTab = e.target.getAttribute('data-tab');

    // Update Buttons
    tabBtns.forEach(btn => btn.classList.remove('active'));
    e.target.classList.add('active');

    // Update Content
    codexContents.forEach(content => {
        if (content.id === `tab-${targetTab}`) {
            content.classList.add('active');
        } else {
            content.classList.remove('active');
        }
    });
}

// Event Listeners
startBtn.addEventListener('click', () => {
    if (soundManager) soundManager.playClick();
    startGame();
});
restartBtn.addEventListener('click', () => {
    if (soundManager) soundManager.playClick();
    startGame();
});
codexBtn.addEventListener('click', () => {
    if (soundManager) soundManager.playClick();
    openCodex();
});
closeCodexBtn.addEventListener('click', () => {
    if (soundManager) soundManager.playClick();
    closeCodex();
});

tabBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        if (soundManager) soundManager.playClick();
        switchTab(e);
    });
});

/**
 * Applies translations to all UI elements with data-i18n
 */
function applyTranslations() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        const translation = t(key);
        if (translation) {
            // Check if it's a card h3 (don't overwrite ICONS if we manually put them, 
            // but here we use innerHTML for the box, so textContent for h3 is fine)
            if (el.tagName === 'INPUT' && el.placeholder) {
                el.placeholder = translation;
            } else {
                el.innerHTML = translation;
            }
        }
    });

    // Re-populate icons because innerHTML above might have wiped them 
    // if the data-i18n was on a parent (it's not, but safety first)
    populateIcons();
}

/**
 * Dynamic mapping of icons to Codex cards and UI elements based on data-icon attributes
 */
function populateIcons() {
    if (typeof ICONS === 'undefined') return;

    // 1. Generic elements with data-icon (e.g. mobile buttons, HUD slots)
    document.querySelectorAll('[data-icon]').forEach(el => {
        const iconId = el.getAttribute('data-icon');
        if (ICONS[iconId]) {
            el.innerHTML = ICONS[iconId];
            // If it's an icon-box or similar, we might want to clear background
            if (el.classList.contains('icon-box') || el.classList.contains('btn-icon')) {
                el.style.background = 'transparent';
            }
        }
    });

    // 2. Specialized populations (like Codex cards that depend on data-i18n for ID)
    // Upgrades / Modules in Codex
    document.querySelectorAll('#tab-upgrades .codex-card').forEach(card => {
        const h3 = card.querySelector('h3[data-i18n]');
        if (h3) {
            const i18nKey = h3.getAttribute('data-i18n');
            const bits = i18nKey.split('.');
            if (bits.length >= 2) {
                const moduleId = bits[1];
                const iconBox = card.querySelector('.icon-box');
                if (iconBox && ICONS[moduleId]) {
                    // Fallback: If no color but has background, transfer it
                    if (!iconBox.style.color && iconBox.style.background && iconBox.style.background !== 'transparent') {
                        iconBox.style.color = iconBox.style.background;
                    }
                    iconBox.innerHTML = ICONS[moduleId];
                    iconBox.style.background = 'transparent';
                }
            }
        }
    });

    // Enemies / Threats in Codex
    document.querySelectorAll('#tab-enemies .codex-card').forEach(card => {
        const h3 = card.querySelector('h3[data-i18n]');
        if (h3) {
            const i18nKey = h3.getAttribute('data-i18n');
            const bits = i18nKey.split('.');
            if (bits.length >= 2) {
                const enemyId = bits[1];
                const iconBox = card.querySelector('.icon-box');
                if (iconBox && ICONS[enemyId]) {
                    iconBox.innerHTML = ICONS[enemyId];
                    // Clear old shapes
                    const shape = iconBox.querySelector('.shape');
                    if (shape) shape.remove();
                    iconBox.style.background = 'transparent';
                }
            }
        }
    });
}

// Language System
document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        const lang = e.target.getAttribute('data-lang');
        setLanguage(lang);

        // Update active state
        document.querySelectorAll('.lang-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');

        // Play click sound
        if (soundManager) soundManager.playClick();
    });
});

// Initialize language on load
const currentLang = getCurrentLanguage();
document.querySelectorAll('.lang-btn').forEach(btn => {
    if (btn.getAttribute('data-lang') === currentLang) {
        btn.classList.add('active');
    } else {
        btn.classList.remove('active');
    }
});
applyTranslations();

window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    camera.width = canvas.width;
    camera.height = canvas.height;
});

gameLoop();

