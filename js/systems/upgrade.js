// VERSÃO ATUALIZADA COM MAGNET E ICE - v2
class UpgradeSystem {
    constructor(player, resumeCallback) {
        this.player = player;
        this.resumeCallback = resumeCallback;

        // Updated colors for Clean Modern look (Soft pastels)
        this.options = [
            // Módulos Existentes
            { id: 'growth', name: 'Core Growth', desc: '+1 Energy Orb', color: '#4dadf7' },
            { id: 'speed', name: 'Turbo Drive', desc: '+Rotation & Speed', color: '#ffd43b' },
            { id: 'radius', name: 'Critical Mass', desc: '+Orb Size', color: '#b197fc' },
            { id: 'health', name: 'System Repair', desc: '+50 Max HP & Heal', color: '#ff8787' },
            { id: 'magnet', name: 'Data Magnet', desc: '+Pickup Range', color: '#69db7c' },
            { id: 'ice', name: 'Cryo Rounds', desc: 'Freezing Attacks', color: '#22b8cf' },
            { id: 'gun', name: 'Tech Barrage', desc: 'Auto-fire Projectiles', color: '#e03131' },
            { id: 'drone', name: 'Drone Swarm', desc: 'Auto-firing Drones', color: '#51cf66' },

            // Módulos Passivos Simples
            { id: 'autosave', name: 'Auto-Save Script', desc: '+67% HP Regen', color: '#10b981' },
            { id: 'scriptopt', name: 'Script Optimization', desc: '+20% Speed', color: '#60a5fa' },
            { id: 'datacomp', name: 'Data Compression', desc: '+50% XP Gain', color: '#fb923c' },
            { id: 'cachemem', name: 'Cache Memory', desc: '+10 HP per XP', color: '#d946ef' },
            { id: 'encrypt', name: 'Encryption Shield', desc: '-25% Damage', color: '#eab308' },

            // Módulos com Efeitos
            { id: 'firewall', name: 'Firewall Module', desc: 'Blocks 1 projectile/5s', color: '#3b82f6' },
            { id: 'debug', name: 'Debug Mode', desc: 'Shows enemy HP bars', color: '#ffffff' },
            { id: 'backup', name: 'Backup System', desc: 'Revive once (50% HP)', color: '#22c55e' },
            { id: 'multithread', name: 'Multi-Threading', desc: 'Orbitals spin both ways', color: '#f0abfc' },
            { id: 'proxy', name: 'Proxy Server', desc: 'Clone absorbs 50% dmg (10s)', color: '#64748b' },

            // Módulos de Combate
            { id: 'virus', name: 'Virus Spread', desc: 'DoT on kill explosion', color: '#8b5cf6' },
            { id: 'forkbomb', name: 'Fork Bomb', desc: 'Temp orbitals per 10 kills', color: '#f97316' },
            { id: 'bruteforce', name: 'Brute Force', desc: 'Shockwave attack (Q, 30s)', color: '#dc2626' },
            { id: 'timewarp', name: 'Time Warp', desc: 'Slow enemies on Dash', color: '#a855f7' },
            { id: 'sqlinject', name: 'SQL Injection', desc: '+15% Crit Chance (x3 dmg)', color: '#fbbf24' },

            // Módulos de Controle
            { id: 'backdoor', name: 'Backdoor Protocol', desc: 'Convert enemy on kill', color: '#0891b2' },
            { id: 'root', name: 'Root Access', desc: 'Control 1 enemy (10s, 90s)', color: '#991b1b' },
            { id: 'packet', name: 'Packet Sniffer', desc: 'Reveal spawns (5s, 45s)', color: '#00ff00' },

            // Ultimates
            { id: 'bluescreen', name: 'Blue Screen', desc: 'Freeze all enemies (T, 50 kills)', color: '#2563eb' },
            { id: 'kernelpanic', name: 'Kernel Panic', desc: 'Mass damage all (Y, 50 kills)', color: '#ef4444' },
            { id: 'quantum', name: 'Quantum Entangle', desc: 'Shared damage (U, 75 kills)', color: '#ec4899' },
            { id: 'zeroday', name: 'Zero-Day Exploit', desc: '+50% dmg after Boss kill', color: '#000000' },
            { id: 'portscan', name: 'Port Scanner', desc: 'Spawn warnings', color: '#0891b2' }
        ];
    }

    showOptions() {
        const container = document.getElementById('cards-container');
        container.innerHTML = '';

        // Sorteia 3 cartas da lista completa (agora 31 opções!)
        const shuffled = this.options.sort(() => 0.5 - Math.random()).slice(0, 3);

        shuffled.forEach(opt => {
            let btn = document.createElement('div');
            btn.className = 'upgrade-card';

            // Set dynamic border color via style, but keep the rest in CSS
            btn.style.setProperty('--card-color', opt.color);

            btn.innerHTML = `
                <div class="card-icon" style="--card-color: ${opt.color}">
                    ${ICONS[opt.id] || ''}
                </div>
                <h3>${t(`upgrade.${opt.id}.name`).toUpperCase()}</h3>
                <p>${t(`upgrade.${opt.id}.desc`)}</p>
            `;

            btn.onclick = () => {
                // Toca som de clique primeiro
                if (window.soundManager) {
                    window.soundManager.playClick();
                }
                this.player.applyUpgrade(opt.id);
                // Consome um upgrade pendente (para múltiplos level ups)
                this.player.consumeUpgrade();
                // Toca som de powerup se soundManager existir
                if (window.soundManager) {
                    window.soundManager.playPowerup();
                }
                document.getElementById('upgrade-screen').classList.add('hidden');
                this.resumeCallback();
            };

            container.appendChild(btn);
        });

        document.getElementById('upgrade-screen').classList.remove('hidden');
    }
}