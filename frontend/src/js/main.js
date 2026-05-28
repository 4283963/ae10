class GemRefractionApp {
    constructor() {
        this.apiBaseUrl = 'http://localhost:8080';
        this.gemScene = null;
        this.controlPanel = null;
        this.lightRay = null;

        this.init();
    }

    init() {
        const container = document.getElementById('three-container');
        this.gemScene = new GemScene(container);

        this.controlPanel = new ControlPanel(this.apiBaseUrl);

        this.lightRay = new LightRay(this.gemScene.scene);

        this.controlPanel.onGemChange = (gem) => {
            this.gemScene.createGem(gem);
        };

        this.controlPanel.onResult = (result) => {
            this.gemScene.updateLightRays(result.rayPath);
            this.gemScene.updateSpectrum(result.spectrum);
        };

        this.setupViewControls();

        this.animate();
    }

    setupViewControls() {
        const btnReset = document.getElementById('btn-reset-view');
        const btnRotate = document.getElementById('btn-auto-rotate');

        btnReset.addEventListener('click', () => {
            this.gemScene.resetView();
        });

        btnRotate.addEventListener('click', () => {
            const isRotating = this.gemScene.toggleAutoRotate();
            btnRotate.classList.toggle('active', isRotating);
            btnRotate.textContent = isRotating ? '⏸️' : '🔃';
        });
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        const time = Date.now();
        this.lightRay.animate(time);
    }
}

window.addEventListener('DOMContentLoaded', () => {
    window.gemApp = new GemRefractionApp();
});
