class ComboSystem {
    constructor() {
        this.count = 0;
        this.timer = 0;
        this.maxTime = 120; // 2 seconds to keep combo
        this.domElement = document.getElementById('hud-combo');
        this.countElement = document.getElementById('combo-count');
        this.isVisible = false;
    }

    addKill() {
        this.count++;
        this.timer = this.maxTime;
        this.updateDOM(true); // Force show

        // Reinicia animação de pulso
        this.domElement.classList.remove('combo-active');
        void this.domElement.offsetWidth; // Trigger Reflow
        this.domElement.classList.add('combo-active');
    }

    update() {
        if (this.timer > 0) {
            this.timer--;
        } else {
            if (this.count > 0) {
                this.count = 0; // Lost combo
                this.updateDOM(false); // Hide
            }
        }
    }

    updateDOM(show) {
        if (show) {
            if (this.count >= 2) {
                this.countElement.innerText = this.count;
                this.domElement.classList.remove('hidden');
                this.isVisible = true;
            }
        } else {
            this.domElement.classList.add('hidden');
            this.isVisible = false;
        }
    }

    // No longer draws to canvas
    draw(ctx) { }
}