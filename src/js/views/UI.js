export default class UI {
    constructor(container, cameraType = "perspective") {
        this.container = container;
        this.cameraModeIndicator = this.createCameraModeIndicator();
        this.updateCameraModeIndicator(cameraType);
    }

    createCameraModeIndicator() {
        const indicator = document.createElement("div");
        indicator.className = "camera-mode-indicator";
        this.container.appendChild(indicator);
        return indicator;
    }

    updateCameraModeIndicator(cameraType) {
        const label = cameraType === "perspective" ? "3D" : "2D";
        this.cameraModeIndicator.textContent = `Режим: ${label} (Space)`;
    }
}
