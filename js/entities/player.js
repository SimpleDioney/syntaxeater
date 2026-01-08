class Player {
    constructor(x, y, worldW, worldH) {
        this.x = x;
        this.y = y;
        this.worldW = worldW;
        this.worldH = worldH;

        this.radius = 15;
        this.color = '#00ff88';

        this.maxHp = 200; // Aumentado de 150 para 200
        this.hp = 200;
        this.hpRegen = 0.15; // Aumentado para compensar dano reduzido
        this.invulnerableFrames = 0; // i-frames para não tomar dano seguido

        // Física
        this.maxSpeed = 6;
        this.acceleration = 0.8;
        this.friction = 0.92;
        this.velX = 0;
        this.velY = 0;

        // RPG
        this.level = 1;
        this.xp = 0;
        this.xpToNextLevel = 20;
        this.score = 0; // Pontuação cumulativa que nunca reseta
        this.highScore = parseInt(localStorage.getItem('syntax-highscore') || '0'); // Carrega do navegador

        // Arma & Builds
        this.orbitals = [];
        this.baseOrbitRadius = 45;
        this.currentOrbitRadius = 45;
        this.rotationSpeed = 0.18;
        this.angle = 0;
        this.addOrbitals(2);

        // NOVOS STATS
        this.pickupRange = 100; // Raio inicial do ímã
        this.weaponElement = 'normal'; // normal, ice
        this.iceChance = 0; // Chance de congelar (0 a 1)

        // --- DASH 2.0 ---
        this.dashCooldown = 0;
        this.dashMaxCooldown = 90; // Cooldown mais alto
        this.isDashing = false;    // Estado de "Atropelamento"
        this.dashTimer = 0;        // Quanto tempo dura o efeito do dash
        this.ghosts = [];          // Rastro visual

        // --- TECH BARRAGE (Tiro Automático) ---
        this.hasGun = false; // Começa sem arma, ganha no upgrade
        this.gunTimer = 0;
        this.gunInterval = 60; // Cadência de tiro

        // --- OVERCLOCK (Ultimate) ---
        this.overclockCharge = 0;
        this.overclockMax = 100; // Precisa de 100 kills para carregar
        this.isOverclocked = false;
        this.overclockTimer = 0;
        this.overclockDuration = 300; // 5 segundos
        this.overclockSpeedMult = 2.0; // 2x mais rápido
        this.overclockSlowMult = 0.3; // Inimigos 30% da velocidade
        
        // Sistema de upgrades pendentes (para múltiplos level ups)
        this.pendingUpgrades = 0; // Quantos upgrades estão pendentes

        // --- DRONES (Pets) ---
        this.drones = [];
        this.hasDrones = false;
        this.droneOrbitRadius = 120; // Mais longe que os orbitais
        this.droneAngle = 0;

        // --- NOVOS MÓDULOS ---
        // Passivos Simples
        this.xpMultiplier = 1.0; // Data Compression
        this.damageReduction = 0; // Encryption Shield
        this.hasCacheMemory = false; // Cache Memory
        this.hasAutoSave = false; // Auto-Save Script
        this.hasScriptOpt = false; // Script Optimization
        
        // Módulos com Efeitos
        this.hasFirewall = false; // Firewall Module
        this.firewallCooldown = 0;
        this.firewallBlocks = 0;
        this.hasDebugMode = false; // Debug Mode
        this.hasBackup = false; // Backup System
        this.backupUsed = false;
        this.hasMultiThread = false; // Multi-Threading
        this.hasProxy = false; // Proxy Server
        this.proxyActive = false;
        this.proxyTimer = 0;
        this.proxyDuration = 600; // 10 segundos
        this.proxyCooldown = 0; // Cooldown em frames (60s = 3600 frames)
        this.proxyMaxCooldown = 3600; // 60 segundos
        
        // Módulos de Combate
        this.hasVirusSpread = false; // Vírus Spread
        this.enemyDoT = {}; // Map de inimigos com DoT
        this.hasForkBomb = false; // Fork Bomb
        this.forkBombKills = 0;
        this.forkBombKillsNeeded = 10;
        this.temporaryOrbitals = []; // Orbitais temporários
        this.hasBruteForce = false; // Brute Force Algorithm
        this.bruteForceCooldown = 0;
        this.bruteForceMaxCooldown = 1800; // 30s
        this.hasTimeWarp = false; // Time Warp
        this.hasSQLInjection = false; // SQL Injection
        this.critChance = 0; // Chance de crítico
        
        // Módulos de Controle
        this.hasBackdoor = false; // Backdoor Protocol
        this.convertedEnemies = []; // Inimigos convertidos
        this.hasRootAccess = false; // Root Access
        this.controlledEnemy = null;
        this.controlTimer = 0;
        this.controlDuration = 600; // 10s
        this.hasPacketSniffer = false; // Packet Sniffer
        this.snifferActive = false;
        this.snifferTimer = 0;
        this.snifferDuration = 300; // 5s
        this.packetSnifferCooldown = 0;
        this.snifferRevealed = false; // Flag para não repetir revelação
        
        // Ultimates
        this.hasBlueScreen = false; // Blue Screen of Death
        this.blueScreenCharge = 0;
        this.blueScreenMax = 50; // 50 kills
        this.hasKernelPanic = false; // Kernel Panic
        this.kernelPanicCharge = 0;
        this.kernelPanicMax = 50;
        this.hasQuantum = false; // Quantum Entanglement
        this.quantumCharge = 0;
        this.quantumMax = 75;
        this.hasZeroDay = false; // Zero-Day Exploit
        this.zeroDayActive = false;
        this.zeroDayTimer = 0;
        this.zeroDayDuration = 900; // 15s
        this.hasPortScanner = false; // Port Scanner
        this.portScannerWarnings = []; // Posições de spawn previstas
        this.revealedSpawns = []; // Packet Sniffer: spawns revelados
    }

    addOrbitals(c) { 
        for (let i = 0; i < c; i++) {
            const orbital = { id: Math.random(), size: 8, direction: 1 }; // direction: 1 = horário, -1 = anti-horário
            if (this.hasMultiThread && Math.random() < 0.5) {
                orbital.direction = -1; // Multi-Threading: alguns giram ao contrário
            }
            this.orbitals.push(orbital);
        }
    }
    gainXp(a, cb) {
        // Data Compression: Multiplica XP
        const actualXp = Math.floor(a * this.xpMultiplier);
        this.xp += actualXp;
        this.score += actualXp;
        this.hp = Math.min(this.hp + 2, this.maxHp);
        
        // Cache Memory: Cura ao coletar XP
        if (this.hasCacheMemory) {
            this.hp = Math.min(this.hp + 10, this.maxHp);
        }
        
        // Processa múltiplos level ups em sequência
        let levelUpsCount = 0;
        while (this.xp >= this.xpToNextLevel) {
            console.log('Level Up! Nível', this.level, '->', this.level + 1);
            this.xp -= this.xpToNextLevel;
            this.level++;
            this.xpToNextLevel = Math.floor(this.xpToNextLevel * 1.4);
            this.hp = this.maxHp;
            levelUpsCount++;
        }
        
        // Acumula upgrades pendentes (um por nível ganho)
        if (levelUpsCount > 0) {
            this.pendingUpgrades += levelUpsCount;
            console.log(`${levelUpsCount} nível(is) ganho(s)! Total de upgrades pendentes: ${this.pendingUpgrades}`);
            
            // Se há upgrades pendentes e callback, processa o primeiro
            if (this.pendingUpgrades > 0 && cb) {
                cb(); // Chama o callback para mostrar o upgrade
            } else if (levelUpsCount > 0 && !cb) {
                console.warn('AVISO: Callback de level up não foi passado!');
            }
        }
    }
    
    // Método para marcar upgrade como processado (chamado quando jogador escolhe upgrade)
    consumeUpgrade() {
        if (this.pendingUpgrades > 0) {
            this.pendingUpgrades--;
            console.log(`Upgrade consumido! Restam ${this.pendingUpgrades} upgrades pendentes.`);
            
            // Se ainda há upgrades pendentes, chama novamente o triggerLevelUp
            if (this.pendingUpgrades > 0 && window.triggerLevelUp) {
                // Pequeno delay para não sobrepor as telas
                setTimeout(() => {
                    window.triggerLevelUp();
                }, 200); // 200ms entre upgrades
            }
        }
    }
    takeDamage(a) { 
        // Dash sempre bloqueia dano
        if (this.isDashing) return false;
        
        // I-frames bloqueiam dano temporariamente (0.25s após último hit)
        if (this.invulnerableFrames > 0) {
            return false; // Bloqueia dano mas não mata
        }
        
        // Encryption Shield: Reduz dano ANTES de verificar Proxy
        const reducedDmg = Math.floor(a * (1 - this.damageReduction));
        let r = Math.floor(this.level / 5);
        const finalDmg = Math.max(1, reducedDmg - r);
        
        // Proxy Server: Ativa clone ao receber dano (cooldown 60s = 3600 frames)
        // Clone ativa ANTES de receber o dano para absorver completamente
        if (this.hasProxy && !this.proxyActive && this.proxyCooldown <= 0 && finalDmg > 0) {
            this.proxyActive = true;
            this.proxyTimer = this.proxyDuration; // 10s
            this.proxyCooldown = this.proxyMaxCooldown; // 60s cooldown
            console.log('Proxy Server ativado! Clone criado por 10s - dano absorvido');
            // Clone absorve dano - player não recebe neste hit
            return false; // Não toma dano, clone absorveu
        }
        
        // Aplica dano e ativa i-frames
        this.hp -= finalDmg;
        this.invulnerableFrames = 10; // 0.17s de i-frames (apenas para evitar dano múltiplo no mesmo frame)
        
        // Backup System: Revive uma vez
        if (this.hp <= 0 && this.hasBackup && !this.backupUsed) {
            this.hp = Math.floor(this.maxHp * 0.5); // 50% HP
            this.backupUsed = true;
            console.log('Backup System ativado! Revivido com 50% HP');
            return false; // Não morre
        }
        
        return this.hp <= 0; 
    }
    applyUpgrade(t) {
        // Módulos Existentes
        if (t == 'growth') this.addOrbitals(1);
        if (t == 'speed') { this.rotationSpeed += 0.05; this.maxSpeed += 0.5; }
        if (t == 'radius') this.orbitals.forEach(o => o.size += 2);
        if (t == 'health') { this.maxHp += 50; this.hp += 50; }
        if (t == 'magnet') { this.pickupRange += 60; console.log('Data Magnet ativado! Pickup range:', this.pickupRange); }
        if (t == 'ice') { this.weaponElement = 'ice'; this.color = '#00ffff'; this.iceChance = 1.0; console.log('Cryo Rounds ativado!'); }
        if (t == 'gun') {
            this.hasGun = true;
            this.gunInterval = Math.max(5, this.gunInterval - 5);
            console.log('Tech Barrage Ativado/Melhorado');
        }
        if (t == 'drone') {
            this.hasDrones = true;
            this.addDrone();
            console.log('Drone System Ativado!');
        }
        
        // Módulos Passivos Simples
        if (t == 'autosave') { this.hasAutoSave = true; this.hpRegen *= 1.67; console.log('Auto-Save Script ativado!'); }
        if (t == 'scriptopt') { this.hasScriptOpt = true; this.maxSpeed *= 1.2; this.acceleration *= 1.2; console.log('Script Optimization ativado!'); }
        if (t == 'datacomp') { this.xpMultiplier += 0.5; console.log('Data Compression ativado! XP:', this.xpMultiplier, 'x'); }
        if (t == 'cachemem') { this.hasCacheMemory = true; console.log('Cache Memory ativado!'); }
        if (t == 'encrypt') { this.damageReduction = Math.min(0.75, this.damageReduction + 0.25); console.log('Encryption Shield ativado! Redução:', this.damageReduction * 100, '%'); }
        
        // Módulos com Efeitos
        if (t == 'firewall') { this.hasFirewall = true; console.log('Firewall Module ativado!'); }
        if (t == 'debug') { this.hasDebugMode = true; console.log('Debug Mode ativado!'); }
        if (t == 'backup') { this.hasBackup = true; console.log('Backup System ativado!'); }
        if (t == 'multithread') { this.hasMultiThread = true; console.log('Multi-Threading ativado!'); }
        if (t == 'proxy') { this.hasProxy = true; console.log('Proxy Server ativado!'); }
        
        // Módulos de Combate
        if (t == 'virus') { this.hasVirusSpread = true; console.log('Vírus Spread ativado!'); }
        if (t == 'forkbomb') { this.hasForkBomb = true; console.log('Fork Bomb ativado!'); }
        if (t == 'bruteforce') { this.hasBruteForce = true; console.log('Brute Force Algorithm ativado! (Tecla Q)'); }
        if (t == 'timewarp') { this.hasTimeWarp = true; console.log('Time Warp ativado!'); }
        if (t == 'sqlinject') { this.hasSQLInjection = true; this.critChance = Math.min(0.5, this.critChance + 0.15); console.log('SQL Injection ativado! Crit:', this.critChance * 100, '%'); }
        
        // Módulos de Controle
        if (t == 'backdoor') { this.hasBackdoor = true; console.log('Backdoor Protocol ativado!'); }
        if (t == 'root') { this.hasRootAccess = true; console.log('Root Access ativado!'); }
        if (t == 'packet') { this.hasPacketSniffer = true; console.log('Packet Sniffer ativado!'); }
        
        // Ultimates
        if (t == 'bluescreen') { this.hasBlueScreen = true; console.log('Blue Screen of Death ativado! (Tecla T)'); }
        if (t == 'kernelpanic') { this.hasKernelPanic = true; console.log('Kernel Panic ativado! (Tecla Y)'); }
        if (t == 'quantum') { this.hasQuantum = true; console.log('Quantum Entanglement ativado! (Tecla U)'); }
        if (t == 'zeroday') { this.hasZeroDay = true; console.log('Zero-Day Exploit ativado!'); }
        if (t == 'portscan') { this.hasPortScanner = true; console.log('Port Scanner ativado!'); }
    }

    addDrone() {
        this.drones.push({
            id: Math.random(),
            angle: Math.random() * Math.PI * 2,
            shootTimer: 0,
            shootInterval: 60
        });
    }

    activateOverclock(soundManager) {
        if (this.overclockCharge >= this.overclockMax && !this.isOverclocked) {
            this.isOverclocked = true;
            this.overclockTimer = this.overclockDuration;
            this.overclockCharge = 0;
            console.log('OVERCLOCK ACTIVATED!');
            if (soundManager) soundManager.playOverclock();
        }
    }
    
    activateBruteForce(soundManager) {
        if (this.hasBruteForce && this.bruteForceCooldown <= 0) {
            this.bruteForceCooldown = this.bruteForceMaxCooldown;
            window.bruteForceActive = true;
            window.bruteForceTimer = 60; // 1 segundo de efeito
            console.log('BRUTE FORCE ACTIVATED!');
            if (soundManager) soundManager.playOverclock(); // Reusa som similar
        }
    }
    
    activateBlueScreen(soundManager) {
        if (this.hasBlueScreen && this.blueScreenCharge >= this.blueScreenMax) {
            this.blueScreenCharge = 0;
            window.blueScreenActive = true;
            window.blueScreenTimer = 180; // 3 segundos
            console.log('BLUE SCREEN OF DEATH ACTIVATED!');
            if (soundManager) soundManager.playDataBreach(); // Som similar
        }
    }
    
    activateKernelPanic(soundManager) {
        if (this.hasKernelPanic && this.kernelPanicCharge >= this.kernelPanicMax) {
            this.kernelPanicCharge = 0;
            window.kernelPanicActive = true;
            console.log('KERNEL PANIC ACTIVATED!');
            if (soundManager) soundManager.playKamikazeExplosion(); // Som de explosão
        }
    }
    
    activateQuantum(soundManager) {
        if (this.hasQuantum && this.quantumCharge >= this.quantumMax) {
            this.quantumCharge = 0;
            window.quantumActive = true;
            window.quantumTimer = 300; // 5 segundos
            console.log('QUANTUM ENTANGLEMENT ACTIVATED!');
            if (soundManager) soundManager.playDataHacked(); // Som similar
        }
    }
    dash() { this.dashCooldown = this.dashMaxCooldown; this.isDashing = true; this.dashTimer = 15; }

    update(input, camera, soundManager) {
        // Auto-Save Script: Cura passiva aumentada (limitada para não ficar imortal)
        const regenMult = this.hasAutoSave ? 1.67 : 1.0; // +67% regen
        const regenAmount = this.hpRegen * regenMult;
        // Limita regen máxima por frame para evitar cura excessiva
        // Com Auto-Save: 0.15 * 1.67 = 0.25 HP/frame = 15 HP/s (máximo)
        const maxRegenPerFrame = 0.3; // Máximo de 0.3 HP por frame (18 HP/s) - reduzido
        if (this.hp < this.maxHp) {
            this.hp += Math.min(regenAmount, maxRegenPerFrame);
        }
        
        // I-Frames
        if (this.invulnerableFrames > 0) this.invulnerableFrames--;

        if (this.dashCooldown > 0) this.dashCooldown--;
        if (this.dashTimer > 0) { this.dashTimer--; if (this.dashTimer % 3 == 0) this.ghosts.push({ x: this.x, y: this.y, alpha: 0.4, radius: this.radius }); } else { this.isDashing = false; }

        // Firewall Module: Cooldown
        if (this.firewallCooldown > 0) this.firewallCooldown--;
        
        // Proxy Server: Timer e Cooldown
        if (this.proxyCooldown > 0) this.proxyCooldown--;
        if (this.proxyActive) {
            this.proxyTimer--;
            if (this.proxyTimer <= 0) {
                this.proxyActive = false;
            }
        }
        
        // Brute Force: Cooldown
        if (this.bruteForceCooldown > 0) this.bruteForceCooldown--;
        
        // Root Access: Timer de controle ou cooldown
        if (this.controlTimer > 0) {
            this.controlTimer--;
            if (this.controlTimer === 0 && this.controlledEnemy) {
                // Restaura cor original
                if (this.controlledEnemy.originalColor) {
                    this.controlledEnemy.color = this.controlledEnemy.originalColor;
                }
                this.controlledEnemy = null;
            }
        } else if (this.controlTimer < 0) {
            // Cooldown (valores negativos)
            this.controlTimer++;
            if (this.controlTimer === 0) {
                // Cooldown terminado, pode usar novamente
                this.controlTimer = 0;
            }
        }
        
        // Packet Sniffer: Timer
        if (this.snifferActive) {
            this.snifferTimer--;
            if (this.snifferTimer <= 0) {
                this.snifferActive = false;
            }
        }
        
        // Zero-Day Exploit: Timer
        if (this.zeroDayActive) {
            this.zeroDayTimer--;
            if (this.zeroDayTimer <= 0) {
                this.zeroDayActive = false;
            }
        }

        // Overclock update
        if (this.isOverclocked) {
            this.overclockTimer--;
            if (this.overclockTimer <= 0) {
                this.isOverclocked = false;
            }
        }

        // Ativa Overclock com tecla R
        if (input.keys['r'] || input.keys['R']) {
            this.activateOverclock(soundManager);
        }
        
        // Ativa Brute Force com tecla Q
        if (input.keys['q'] || input.keys['Q']) {
            this.activateBruteForce(soundManager);
        }
        
        // Ativa Blue Screen com tecla T
        if ((input.keys['t'] || input.keys['T']) && this.hasBlueScreen && this.blueScreenCharge >= this.blueScreenMax) {
            this.activateBlueScreen(soundManager);
        }
        
        // Ativa Kernel Panic com tecla Y
        if ((input.keys['y'] || input.keys['Y']) && this.hasKernelPanic && this.kernelPanicCharge >= this.kernelPanicMax) {
            this.activateKernelPanic(soundManager);
        }
        
        // Ativa Quantum Entanglement com tecla U
        if ((input.keys['u'] || input.keys['U']) && this.hasQuantum && this.quantumCharge >= this.quantumMax) {
            this.activateQuantum(soundManager);
        }
        
        // Ativa Root Access com tecla E (seleciona inimigo mais próximo)
        if ((input.keys['e'] || input.keys['E']) && this.hasRootAccess && !this.controlledEnemy && this.controlTimer <= 0) {
            window.rootAccessReady = true; // Flag para collision.js ativar
        }
        
        // Ativa Packet Sniffer com tecla P (cooldown 45s = 2700 frames)
        if ((input.keys['p'] || input.keys['P']) && this.hasPacketSniffer && !this.snifferActive && (!this.packetSnifferCooldown || this.packetSnifferCooldown <= 0)) {
            this.snifferActive = true;
            this.snifferTimer = this.snifferDuration; // 5s
            this.packetSnifferCooldown = 2700; // 45s cooldown
            console.log('PACKET SNIFFER ACTIVATED!');
            if (soundManager) soundManager.playDataBreach(); // Som similar
        }
        
        // Packet Sniffer: Cooldown
        if (this.packetSnifferCooldown > 0) {
            this.packetSnifferCooldown--;
        }

        let speedMult = this.isOverclocked ? this.overclockSpeedMult : 1.0;
        let dx = 0, dy = 0;
        if (input.keys['w'] || input.keys['arrowup']) dy = -1;
        if (input.keys['s'] || input.keys['arrowdown']) dy = 1;
        if (input.keys['a'] || input.keys['arrowleft']) dx = -1;
        if (input.keys['d'] || input.keys['arrowright']) dx = 1;
        if (dx != 0 || dy != 0) { let l = Math.sqrt(dx * dx + dy * dy); dx /= l; dy /= l; this.velX += dx * this.acceleration * speedMult; this.velY += dy * this.acceleration * speedMult; }

        // DASH TRIGGER
        if (input.keys[' '] && this.dashCooldown <= 0) {
            this.dashCooldown = this.dashMaxCooldown;
            this.isDashing = true;
            this.dashTimer = 15;
            if (soundManager) soundManager.playDash(); // Sound Trigger
            let f = 25;
            if (dx != 0 || dy != 0) { this.velX = dx * f; this.velY = dy * f; } else { this.velX = f; }
            camera.shake(5);
            
            // Time Warp: Inimigos próximos ficam lentos ao usar Dash
            if (this.hasTimeWarp) {
                window.timeWarpActive = true;
                window.timeWarpTimer = 120; // 2 segundos
            }
        }

        let fric = this.isDashing ? 0.95 : this.friction; this.velX *= fric; this.velY *= fric;
        let maxSpd = this.maxSpeed * speedMult;
        if (!this.isDashing) { let s = Math.sqrt(this.velX * this.velX + this.velY * this.velY); if (s > maxSpd) { this.velX = (this.velX / s) * maxSpd; this.velY = (this.velY / s) * maxSpd; } }
        this.x += this.velX; this.y += this.velY;
        if (this.x < this.radius) { this.x = this.radius; this.velX *= -0.5; } if (this.x > this.worldW - this.radius) { this.x = this.worldW - this.radius; this.velX *= -0.5; }
        if (this.y < this.radius) { this.y = this.radius; this.velY *= -0.5; } if (this.y > this.worldH - this.radius) { this.y = this.worldH - this.radius; this.velY *= -0.5; }
        this.angle += this.rotationSpeed * speedMult;
        let tr = this.baseOrbitRadius + Math.sqrt(this.velX * this.velX + this.velY * this.velY) * 5;
        if (this.isDashing) tr = 150;
        this.currentOrbitRadius += (tr - this.currentOrbitRadius) * 0.1;
        let sp = (Math.PI * 2) / this.orbitals.length;
        
        // Multi-Threading: Orbitais giram em direções diferentes
        this.orbitals.forEach((o, i) => { 
            let orbitalAngle = this.angle + (sp * i);
            // Se tem Multi-Threading e direção = -1, gira ao contrário
            if (this.hasMultiThread && o.direction === -1) {
                orbitalAngle = -this.angle + (sp * i);
            }
            o.x = this.x + Math.cos(orbitalAngle) * this.currentOrbitRadius; 
            o.y = this.y + Math.sin(orbitalAngle) * this.currentOrbitRadius; 
        });
        
        // Orbitais temporários do Fork Bomb (atualizado no main.js, apenas posiciona aqui)
        if (this.temporaryOrbitals.length > 0) {
            let tempSp = (Math.PI * 2) / this.temporaryOrbitals.length;
            this.temporaryOrbitals.forEach((orb, i) => {
                let ma = this.angle + (tempSp * i) + Math.PI; // Offset de 180° dos normais
                orb.x = this.x + Math.cos(ma) * this.currentOrbitRadius;
                orb.y = this.y + Math.sin(ma) * this.currentOrbitRadius;
            });
        }

        // Update Drones
        if (this.hasDrones) {
            this.droneAngle += 0.03 * speedMult;
            let droneSp = (Math.PI * 2) / this.drones.length;
            this.drones.forEach((drone, i) => {
                let ma = this.droneAngle + (droneSp * i);
                drone.x = this.x + Math.cos(ma) * this.droneOrbitRadius;
                drone.y = this.y + Math.sin(ma) * this.droneOrbitRadius;
                drone.angle = ma;
            });
        }
    }

    autoShoot(enemies, projectileList, soundManager) {
        if (!this.hasGun) return;

        this.gunTimer++;
        if (this.gunTimer >= this.gunInterval) {
            // Acha o inimigo mais próximo
            let closest = null;
            let minDist = 1000000;

            enemies.forEach(e => {
                const dx = e.x - this.x;
                const dy = e.y - this.y;
                const d2 = dx * dx + dy * dy;
                if (d2 < 400000 && d2 < minDist) { // Alcance maximo 600px
                    minDist = d2;
                    closest = e;
                }
            });

            if (closest) {
                this.gunTimer = 0;
                // Cria tiro do player (isEnemy = false)
                projectileList.push(new Projectile(this.x, this.y, closest.x, closest.y, false));
                if (soundManager) soundManager.playShoot();
            }
        }
    }
    
    droneShoot(enemies, projectileList, soundManager) {
        if (!this.hasDrones) return;

        this.drones.forEach(drone => {
            drone.shootTimer++;
            if (drone.shootTimer >= drone.shootInterval) {
                // Acha inimigo mais próximo
                let closest = null;
                let minDist = 1000000;

                enemies.forEach(e => {
                    const dx = e.x - drone.x;
                    const dy = e.y - drone.y;
                    const d2 = dx * dx + dy * dy;
                    if (d2 < 400000 && d2 < minDist) {
                        minDist = d2;
                        closest = e;
                    }
                });

                if (closest) {
                    drone.shootTimer = 0;
                    let proj = new Projectile(drone.x, drone.y, closest.x, closest.y, false);
                    proj.color = '#00ff00'; // Verde para drones
                    projectileList.push(proj);
                    if (soundManager) soundManager.playShoot();
                }
            }
        });
    }

    draw(ctx) {
        // 1. Ghosts (Rastro simples e limpo)
        this.ghosts.forEach((g) => {
            ctx.globalAlpha = g.alpha;
            ctx.fillStyle = this.isDashing ? '#00ffff' : '#88ffcc';
            ctx.beginPath();
            ctx.arc(g.x, g.y, g.radius, 0, Math.PI * 2);
            ctx.fill();
            g.alpha -= 0.05;
        });
        this.ghosts = this.ghosts.filter(g => g.alpha > 0);
        ctx.globalAlpha = 1.0;

        // 2. Conexões
        ctx.beginPath();
        ctx.strokeStyle = this.weaponElement === 'ice' ? 'rgba(0, 255, 255, 0.2)' : 'rgba(255, 255, 255, 0.2)';
        ctx.lineWidth = 2;
        this.orbitals.forEach(orb => {
            ctx.moveTo(this.x, this.y);
            ctx.lineTo(orb.x, orb.y);
        });
        ctx.stroke();

        // 3. Orbitais (Mudança de Cor aqui)
        ctx.fillStyle = this.weaponElement === 'ice' ? '#00ffff' : '#fff';
        ctx.shadowBlur = this.weaponElement === 'ice' ? 15 : 0;
        ctx.shadowColor = '#00ffff';
        this.orbitals.forEach(orb => {
            ctx.beginPath();
            ctx.arc(orb.x, orb.y, orb.size, 0, Math.PI * 2);
            ctx.fill();
        });
        ctx.shadowBlur = 0;
        
        // 3.5. Orbitais Temporários do Fork Bomb (laranja pulsante)
        if (this.temporaryOrbitals.length > 0) {
            ctx.fillStyle = '#fb923c';
            ctx.shadowBlur = 10;
            ctx.shadowColor = '#fb923c';
            this.temporaryOrbitals.forEach(orb => {
                let pulse = 1.0 + Math.sin(Date.now() * 0.01 + orb.id) * 0.1;
                ctx.beginPath();
                ctx.arc(orb.x, orb.y, orb.size * pulse, 0, Math.PI * 2);
                ctx.fill();
            });
            ctx.shadowBlur = 0;
            
            // Linhas conectando orbitais temporários
            ctx.strokeStyle = 'rgba(251, 146, 60, 0.3)';
            ctx.lineWidth = 1;
            this.temporaryOrbitals.forEach(orb => {
                ctx.beginPath();
                ctx.moveTo(this.x, this.y);
                ctx.lineTo(orb.x, orb.y);
                ctx.stroke();
            });
        }
        
        // 3.6. Firewall Module: Escudo hexagonal ao redor
        if (this.hasFirewall && this.firewallCooldown <= 0) {
            ctx.strokeStyle = '#3b82f6';
            ctx.lineWidth = 3;
            ctx.globalAlpha = 0.6;
            ctx.beginPath();
            const shieldSize = this.radius + 10;
            for (let i = 0; i < 6; i++) {
                const angle = (i * Math.PI / 3);
                const x = this.x + Math.cos(angle) * shieldSize;
                const y = this.y + Math.sin(angle) * shieldSize;
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.closePath();
            ctx.stroke();
            ctx.globalAlpha = 1.0;
        }
        
        // 3.7. Proxy Server: Clone
        if (this.proxyActive) {
            ctx.globalAlpha = 0.5;
            ctx.fillStyle = '#64748b';
            ctx.beginPath();
            ctx.arc(this.x - 50, this.y - 50, this.radius, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.globalAlpha = 1.0;
        }

        // 3.5. Drones (Pets)
        if (this.hasDrones) {
            this.drones.forEach(drone => {
                ctx.fillStyle = '#00ff00';
                ctx.shadowBlur = 10;
                ctx.shadowColor = '#00ff00';
                ctx.beginPath();
                ctx.arc(drone.x, drone.y, 6, 0, Math.PI * 2);
                ctx.fill();
                ctx.shadowBlur = 0;

                // Linha conectando ao player
                ctx.strokeStyle = 'rgba(0, 255, 0, 0.3)';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(this.x, this.y);
                ctx.lineTo(drone.x, drone.y);
                ctx.stroke();
            });
        }

        // 4. Player (Design Flat)
        // Efeito Overclock (Tela vermelha/preto)
        if (this.isOverclocked) {
            ctx.fillStyle = 'rgba(255, 0, 0, 0.1)';
            ctx.fillRect(this.x - 1000, this.y - 1000, 2000, 2000);
        }

        // Círculo Principal
        ctx.fillStyle = this.isOverclocked ? '#ff0000' : (this.isDashing ? '#00ffff' : this.color);
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();

        // Borda Branca (ou vermelha se overclocked)
        ctx.strokeStyle = this.isOverclocked ? '#ff0000' : '#fff';
        ctx.lineWidth = this.isOverclocked ? 5 : 3;
        ctx.stroke();

        // Barra de Vida Minimalista
        const hpPct = this.hp / this.maxHp;
        // Fundo cinza escuro
        ctx.fillStyle = '#333';
        ctx.fillRect(this.x - 20, this.y - 30, 40, 6);
        // Vida (Verde ou Vermelho)
        ctx.fillStyle = hpPct < 0.3 ? '#ff3355' : '#00ff88';
        ctx.fillRect(this.x - 20, this.y - 30, 40 * hpPct, 6);
        // Borda da barra
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 1;
        ctx.strokeRect(this.x - 20, this.y - 30, 40, 6);
    }
}