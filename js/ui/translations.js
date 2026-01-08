const TRANSLATIONS = {
    'pt-br': {
        // Menu Principal
        'menu.title': 'SYNTAX EATER',
        'menu.subtitle': 'VIOLAÇÃO DE SISTEMA DETECTADA',
        'menu.start': 'INICIALIZAR',
        'menu.database': 'BASE DE DADOS',

        // Controles
        'controls.move': 'MOVER',
        'controls.dash': 'DASH',
        'controls.bruteforce': 'FORÇA BRUTA',
        'controls.root': 'ACESSO ROOT',
        'controls.overclock': 'OVERCLOCK',
        'controls.bluescreen': 'TELA AZUL',
        'controls.kernelpanic': 'KERNEL PANIC',
        'controls.quantum': 'QUANTUM',

        // HUD
        'hud.level': 'LVL',
        'hud.score': 'PONTOS',
        'hud.dashReady': 'DASH PRONTO',
        'hud.dashRecharging': 'RECARREGANDO...',

        // Game Over
        'gameover.title': 'FALHA DO SISTEMA',
        'gameover.subtitle': 'CONEXÃO TERMINADA',
        'gameover.levelReached': 'NÍVEL ALCANÇADO',
        'gameover.restart': 'REINICIAR SISTEMA',

        // Upgrade
        'upgrade.title': 'UPGRADE DO SISTEMA',
        'upgrade.subtitle': 'SELECIONE APRIMORAMENTO',

        // Database/Codex
        'codex.title': 'BASE DE DADOS',
        'codex.threats': 'AMEAÇAS',
        'codex.modules': 'MÓDULOS',
        'codex.close': 'FECHAR',

        // Boss Warning
        'boss.warning': 'AVISO: SINAL MASSIVO DETECTADO',
        'boss.approaching': 'APROXIMANDO EM',

        // Upgrades
        'upgrade.growth.name': 'Crescimento do Núcleo',
        'upgrade.growth.desc': '+1 Orbe de Energia',
        'upgrade.speed.name': 'Turbo Drive',
        'upgrade.speed.desc': '+Rotação & Velocidade',
        'upgrade.radius.name': 'Massa Crítica',
        'upgrade.radius.desc': '+Tamanho do Orbe',
        'upgrade.health.name': 'Reparo do Sistema',
        'upgrade.health.desc': '+50 HP Máx & Cura',
        'upgrade.magnet.name': 'Ímã de Dados',
        'upgrade.magnet.desc': '+Alcance de Coleta',
        'upgrade.ice.name': 'Munição Criogênica',
        'upgrade.ice.desc': 'Ataques Congelantes',
        'upgrade.gun.name': 'Barragem Técnica',
        'upgrade.gun.desc': 'Projéteis Automáticos',
        'upgrade.drone.name': 'Enxame de Drones',
        'upgrade.drone.desc': 'Drones Autônomos',
        'upgrade.autosave.name': 'Script Auto-Save',
        'upgrade.autosave.desc': '+67% Regen de HP',
        'upgrade.scriptopt.name': 'Otimização de Script',
        'upgrade.scriptopt.desc': '+20% Velocidade',
        'upgrade.datacomp.name': 'Compressão de Dados',
        'upgrade.datacomp.desc': '+50% Ganho de XP',
        'upgrade.cachemem.name': 'Memória Cache',
        'upgrade.cachemem.desc': '+10 HP por XP',
        'upgrade.encrypt.name': 'Escudo de Criptografia',
        'upgrade.encrypt.desc': '-25% Dano',
        'upgrade.firewall.name': 'Módulo Firewall',
        'upgrade.firewall.desc': 'Bloqueia 1 projétil/5s',
        'upgrade.debug.name': 'Modo Debug',
        'upgrade.debug.desc': 'Mostra HP dos inimigos',
        'upgrade.backup.name': 'Sistema de Backup',
        'upgrade.backup.desc': 'Revive 1x (50% HP)',
        'upgrade.multithread.name': 'Multi-Threading',
        'upgrade.multithread.desc': 'Orbitais giram em 2 direções',
        'upgrade.proxy.name': 'Servidor Proxy',
        'upgrade.proxy.desc': 'Clone absorve 50% dano (10s)',
        'upgrade.virus.name': 'Propagação de Vírus',
        'upgrade.virus.desc': 'DoT na explosão de morte',
        'upgrade.forkbomb.name': 'Fork Bomb',
        'upgrade.forkbomb.desc': 'Orbitais temp a cada 10 mortes',
        'upgrade.bruteforce.name': 'Força Bruta',
        'upgrade.bruteforce.desc': 'Ataque de onda (Q, 30s)',
        'upgrade.timewarp.name': 'Distorção Temporal',
        'upgrade.timewarp.desc': 'Desacelera inimigos no Dash',
        'upgrade.sqlinject.name': 'Injeção SQL',
        'upgrade.sqlinject.desc': '+15% Chance Crítico (x3)',
        'upgrade.backdoor.name': 'Protocolo Backdoor',
        'upgrade.backdoor.desc': 'Converte inimigo ao matar',
        'upgrade.root.name': 'Acesso Root',
        'upgrade.root.desc': 'Controla 1 inimigo (10s, 90s)',
        'upgrade.packet.name': 'Sniffer de Pacotes',
        'upgrade.packet.desc': 'Revela spawns (5s, 45s)',
        'upgrade.bluescreen.name': 'Tela Azul',
        'upgrade.bluescreen.desc': 'Congela todos (T, 50 mortes)',
        'upgrade.kernelpanic.name': 'Kernel Panic',
        'upgrade.kernelpanic.desc': 'Dano em massa (Y, 50 mortes)',
        'upgrade.quantum.name': 'Entrelaçamento Quântico',
        'upgrade.quantum.desc': 'Dano compartilhado (U, 75 mortes)',
        'upgrade.zeroday.name': 'Exploit Zero-Day',
        'upgrade.zeroday.desc': '+50% dano após matar Boss',
        'upgrade.portscan.name': 'Scanner de Portas',
        'upgrade.portscan.desc': 'Avisos de spawn',

        // Enemies
        'enemy.boss': 'BOSS',
        'enemy.boss.desc': 'Alto nível de ameaça. Emite ataques em espiral.',
        'enemy.tank': 'TANQUE',
        'enemy.tank.desc': 'Alta durabilidade. Movimento lento. Casco Hexagonal.',
        'enemy.speeder': 'VELOZ',
        'enemy.speeder.desc': 'Rápido e ágil. Baixa durabilidade. Estrutura Triangular.',
        'enemy.shooter': 'ATIRADOR',
        'enemy.shooter.desc': 'Atacante à distância. Mantém distância.',
        'enemy.kamikaze': 'KAMIKAZE',
        'enemy.kamikaze.desc': 'Unidade explosiva de proximidade. Assinatura pulsante.',
        'enemy.buffer': 'BUFFER',
        'enemy.buffer.desc': 'Unidade de suporte. Não ataca. Liga-se aos aliados.',

        // Mensagens Flutuantes
        'msg.databreach': 'VIOLAÇÃO DE DADOS DETECTADA!',
        'msg.levelup': 'LEVEL UP!',
        'msg.overclock': 'OVERCLOCK ATIVADO!'
    },
    'en-us': {
        // Main Menu
        'menu.title': 'SYNTAX EATER',
        'menu.subtitle': 'SYSTEM BREACH DETECTED',
        'menu.start': 'INITIALIZE',
        'menu.database': 'DATABASE',

        // Controls
        'controls.move': 'MOVE',
        'controls.dash': 'DASH',
        'controls.bruteforce': 'BRUTE FORCE',
        'controls.root': 'ROOT ACCESS',
        'controls.overclock': 'OVERCLOCK',
        'controls.bluescreen': 'BLUE SCREEN',
        'controls.kernelpanic': 'KERNEL PANIC',
        'controls.quantum': 'QUANTUM',

        // HUD
        'hud.level': 'LVL',
        'hud.score': 'SCORE',
        'hud.dashReady': 'DASH READY',
        'hud.dashRecharging': 'RECHARGING...',

        // Game Over
        'gameover.title': 'SYSTEM FAILURE',
        'gameover.subtitle': 'CONNECTION TERMINATED',
        'gameover.levelReached': 'LEVEL REACHED',
        'gameover.restart': 'REBOOT SYSTEM',

        // Upgrade
        'upgrade.title': 'SYSTEM UPGRADE',
        'upgrade.subtitle': 'SELECT AUGMENTATION',

        // Database/Codex
        'codex.title': 'DATABASE',
        'codex.threats': 'THREATS',
        'codex.modules': 'MODULES',
        'codex.close': 'CLOSE',

        // Boss Warning
        'boss.warning': 'WARNING: MASSIVE SIGNAL DETECTED',
        'boss.approaching': 'APPROACHING IN',

        // Upgrades
        'upgrade.growth.name': 'Core Growth',
        'upgrade.growth.desc': '+1 Energy Orb',
        'upgrade.speed.name': 'Turbo Drive',
        'upgrade.speed.desc': '+Rotation & Speed',
        'upgrade.radius.name': 'Critical Mass',
        'upgrade.radius.desc': '+Orb Size',
        'upgrade.health.name': 'System Repair',
        'upgrade.health.desc': '+50 Max HP & Heal',
        'upgrade.magnet.name': 'Data Magnet',
        'upgrade.magnet.desc': '+Pickup Range',
        'upgrade.ice.name': 'Cryo Rounds',
        'upgrade.ice.desc': 'Freezing Attacks',
        'upgrade.gun.name': 'Tech Barrage',
        'upgrade.gun.desc': 'Auto-fire Projectiles',
        'upgrade.drone.name': 'Drone Swarm',
        'upgrade.drone.desc': 'Auto-firing Drones',
        'upgrade.autosave.name': 'Auto-Save Script',
        'upgrade.autosave.desc': '+67% HP Regen',
        'upgrade.scriptopt.name': 'Script Optimization',
        'upgrade.scriptopt.desc': '+20% Speed',
        'upgrade.datacomp.name': 'Data Compression',
        'upgrade.datacomp.desc': '+50% XP Gain',
        'upgrade.cachemem.name': 'Cache Memory',
        'upgrade.cachemem.desc': '+10 HP per XP',
        'upgrade.encrypt.name': 'Encryption Shield',
        'upgrade.encrypt.desc': '-25% Damage',
        'upgrade.firewall.name': 'Firewall Module',
        'upgrade.firewall.desc': 'Blocks 1 projectile/5s',
        'upgrade.debug.name': 'Debug Mode',
        'upgrade.debug.desc': 'Shows enemy HP bars',
        'upgrade.backup.name': 'Backup System',
        'upgrade.backup.desc': 'Revive once (50% HP)',
        'upgrade.multithread.name': 'Multi-Threading',
        'upgrade.multithread.desc': 'Orbitals spin both ways',
        'upgrade.proxy.name': 'Proxy Server',
        'upgrade.proxy.desc': 'Clone absorbs 50% dmg (10s)',
        'upgrade.virus.name': 'Virus Spread',
        'upgrade.virus.desc': 'DoT on kill explosion',
        'upgrade.forkbomb.name': 'Fork Bomb',
        'upgrade.forkbomb.desc': 'Temp orbitals per 10 kills',
        'upgrade.bruteforce.name': 'Brute Force',
        'upgrade.bruteforce.desc': 'Shockwave attack (Q, 30s)',
        'upgrade.timewarp.name': 'Time Warp',
        'upgrade.timewarp.desc': 'Slow enemies on Dash',
        'upgrade.sqlinject.name': 'SQL Injection',
        'upgrade.sqlinject.desc': '+15% Crit Chance (x3 dmg)',
        'upgrade.backdoor.name': 'Backdoor Protocol',
        'upgrade.backdoor.desc': 'Convert enemy on kill',
        'upgrade.root.name': 'Root Access',
        'upgrade.root.desc': 'Control 1 enemy (10s, 90s)',
        'upgrade.packet.name': 'Packet Sniffer',
        'upgrade.packet.desc': 'Reveal spawns (5s, 45s)',
        'upgrade.bluescreen.name': 'Blue Screen',
        'upgrade.bluescreen.desc': 'Freeze all enemies (T, 50 kills)',
        'upgrade.kernelpanic.name': 'Kernel Panic',
        'upgrade.kernelpanic.desc': 'Mass damage all (Y, 50 kills)',
        'upgrade.quantum.name': 'Quantum Entangle',
        'upgrade.quantum.desc': 'Shared damage (U, 75 kills)',
        'upgrade.zeroday.name': 'Zero-Day Exploit',
        'upgrade.zeroday.desc': '+50% dmg after Boss kill',
        'upgrade.portscan.name': 'Port Scanner',
        'upgrade.portscan.desc': 'Spawn warnings',

        // Enemies
        'enemy.boss': 'BOSS',
        'enemy.boss.desc': 'High threat level. Emits spiral attacks.',
        'enemy.tank': 'TANK',
        'enemy.tank.desc': 'High durability. Slow movement. Hexagonal Hull.',
        'enemy.speeder': 'SPEEDER',
        'enemy.speeder.desc': 'Fast and agile. Low durability. Triangular Frame.',
        'enemy.shooter': 'SHOOTER',
        'enemy.shooter.desc': 'Ranged attacker. Maintains distance.',
        'enemy.kamikaze': 'KAMIKAZE',
        'enemy.kamikaze.desc': 'Explosive proximity unit. Pulsing signature.',
        'enemy.buffer': 'BUFFER',
        'enemy.buffer.desc': 'Support unit. Does not attack. Links to allies.',

        // Floating Messages
        'msg.databreach': 'DATA BREACH DETECTED!',
        'msg.levelup': 'LEVEL UP!',
        'msg.overclock': 'OVERCLOCK ACTIVATED!'
    }
};

// Get current language from localStorage or default to pt-br
function getCurrentLanguage() {
    return localStorage.getItem('game-language') || 'pt-br';
}

// Set language and save to localStorage
function setLanguage(lang) {
    localStorage.setItem('game-language', lang);
    applyTranslations();
}

// Get translation for a key
function t(key) {
    const lang = getCurrentLanguage();
    if (!TRANSLATIONS[lang]) return key;
    return TRANSLATIONS[lang][key] || key;
}
