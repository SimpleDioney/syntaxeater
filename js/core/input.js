class InputHandler {
    constructor() {
        this.keys = {};
        this.isMobile = this.detectMobile();

        // Joystick state
        this.joystick = {
            active: false,
            startX: 0,
            startY: 0,
            currentX: 0,
            currentY: 0,
            dx: 0,
            dy: 0
        };

        // Ouve quando aperta uma tecla
        window.addEventListener('keydown', (e) => {
            const key = e.key.toLowerCase();
            this.keys[key] = true;

            // Previne comportamento padrão para teclas de jogo (espaço, setas, WASD)
            if (key === ' ' || key === 'arrowup' || key === 'arrowdown' ||
                key === 'arrowleft' || key === 'arrowright' ||
                key === 'w' || key === 'a' || key === 's' || key === 'd') {
                e.preventDefault();
            }
        });

        // Ouve quando solta uma tecla
        window.addEventListener('keyup', (e) => {
            const key = e.key.toLowerCase();
            this.keys[key] = false;

            // Previne comportamento padrão para teclas de jogo
            if (key === ' ' || key === 'arrowup' || key === 'arrowdown' ||
                key === 'arrowleft' || key === 'arrowright' ||
                key === 'w' || key === 'a' || key === 's' || key === 'd') {
                e.preventDefault();
            }
        });

        // Inicializa controles mobile se necessário
        if (this.isMobile) {
            this.initMobileControls();
        }
    }

    detectMobile() {
        return ('ontouchstart' in window) ||
            (navigator.maxTouchPoints > 0) ||
            (window.matchMedia('(pointer: coarse)').matches);
    }

    initMobileControls() {
        // Espera o DOM carregar
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.setupMobileControls());
        } else {
            this.setupMobileControls();
        }
    }

    setupMobileControls() {
        const joystickBase = document.getElementById('joystick-base');
        const joystickStick = document.getElementById('joystick-stick');
        const dashBtn = document.getElementById('btn-dash');

        if (!joystickBase || !joystickStick) {
            console.warn('Mobile controls not found in DOM');
            return;
        }

        // Joystick Touch Events
        joystickBase.addEventListener('touchstart', (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            const rect = joystickBase.getBoundingClientRect();

            this.joystick.active = true;
            this.joystick.startX = rect.left + rect.width / 2;
            this.joystick.startY = rect.top + rect.height / 2;

            this.updateJoystick(touch.clientX, touch.clientY, joystickStick, rect);
        }, { passive: false });

        joystickBase.addEventListener('touchmove', (e) => {
            e.preventDefault();
            if (!this.joystick.active) return;

            const touch = e.touches[0];
            const rect = joystickBase.getBoundingClientRect();
            this.updateJoystick(touch.clientX, touch.clientY, joystickStick, rect);
        }, { passive: false });

        joystickBase.addEventListener('touchend', (e) => {
            e.preventDefault();
            this.joystick.active = false;
            this.joystick.dx = 0;
            this.joystick.dy = 0;

            // Reset visual position
            joystickStick.style.transform = 'translate(0, 0)';

            // Clear movement keys
            this.keys['w'] = false;
            this.keys['a'] = false;
            this.keys['s'] = false;
            this.keys['d'] = false;
        }, { passive: false });

        // Dash Button
        if (dashBtn) {
            dashBtn.addEventListener('touchstart', (e) => {
                e.preventDefault();
                this.keys[' '] = true;
                dashBtn.classList.add('active');
            }, { passive: false });

            dashBtn.addEventListener('touchend', (e) => {
                e.preventDefault();
                this.keys[' '] = false;
                dashBtn.classList.remove('active');
            }, { passive: false });
        }

        // Skill Buttons (Q, E, R, T, Y, U)
        const skillButtons = document.querySelectorAll('.skill-btn');
        skillButtons.forEach(btn => {
            const key = btn.getAttribute('data-key');
            if (key) {
                btn.addEventListener('touchstart', (e) => {
                    e.preventDefault();
                    this.keys[key] = true;
                    btn.classList.add('active');
                }, { passive: false });

                btn.addEventListener('touchend', (e) => {
                    e.preventDefault();
                    this.keys[key] = false;
                    btn.classList.remove('active');
                }, { passive: false });
            }
        });

        // Prevent default touch behaviors on game canvas
        const canvas = document.getElementById('gameCanvas');
        if (canvas) {
            canvas.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
            canvas.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
        }

        console.log('Mobile controls initialized');
    }

    updateJoystick(touchX, touchY, stickElement, baseRect) {
        const maxDistance = baseRect.width / 2 - 25; // Limit stick movement

        let dx = touchX - this.joystick.startX;
        let dy = touchY - this.joystick.startY;

        // Calculate distance from center
        const distance = Math.sqrt(dx * dx + dy * dy);

        // Clamp to max distance
        if (distance > maxDistance) {
            dx = (dx / distance) * maxDistance;
            dy = (dy / distance) * maxDistance;
        }

        // Update visual position
        stickElement.style.transform = `translate(${dx}px, ${dy}px)`;

        // Normalize values (-1 to 1)
        this.joystick.dx = dx / maxDistance;
        this.joystick.dy = dy / maxDistance;

        // Convert to WASD keys with deadzone
        const deadzone = 0.3;

        this.keys['w'] = this.joystick.dy < -deadzone;
        this.keys['s'] = this.joystick.dy > deadzone;
        this.keys['a'] = this.joystick.dx < -deadzone;
        this.keys['d'] = this.joystick.dx > deadzone;
    }

    // Função auxiliar para saber se está movendo
    isMoving() {
        return this.keys['w'] || this.keys['a'] || this.keys['s'] || this.keys['d'] ||
            this.keys['arrowup'] || this.keys['arrowleft'] || this.keys['arrowdown'] || this.keys['arrowright'];
    }

    // Retorna direção do joystick normalizada (para movimento suave)
    getJoystickDirection() {
        if (this.joystick.active) {
            return {
                x: this.joystick.dx,
                y: this.joystick.dy
            };
        }
        return null;
    }
}
