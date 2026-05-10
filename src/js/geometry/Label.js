import {Vector3} from "three";
import {CSS2DObject, CSS2DRenderer} from "three/examples/jsm/renderers/CSS2DRenderer.js";

//Класс создания и управления объектами названий магазинов на 3D сцене.
export default class Label {
    static MIN_PRIORITY = 1;
    static MAX_PRIORITY = 100;
    static MIN_FONT_SCALE = 1;
    static MAX_FONT_SCALE = 3;

    constructor(text, priority = 0) {
        this.text = text;
        this.priority = priority;
        this.element = this.createElement();
        this.object = this.createObject();
    }

    createElement() {
        const element = document.createElement("div");
        element.className = "shop-label";
        element.textContent = this.text;
        element.style.fontSize = `${this.getFontScale()}em`;
        return element;
    }

    getFontScale() {
        return Label.getFontScaleByPriority(this.priority);
    }

    createObject() {
        const object = new CSS2DObject(this.element);
        object.position.set(0, 0.7, 0);
        object.renderOrder = this.priority;
        object.userData.priority = this.priority;
        object.userData.isShopLabel = true;
        this.element.style.zIndex = String(this.priority);
        this.renderOrder = this.priority;
        return object;
    }

    static createRenderer(container) {
        const renderer = new CSS2DRenderer();
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.domElement.style.position = "absolute";
        renderer.domElement.style.top = "0";
        renderer.domElement.style.pointerEvents = "none";
        container.appendChild(renderer.domElement);
        return renderer;
    }

    static create(text, priority = 0) {
        const label = new Label(text, priority);
        return label.object;
    }

    static getFontScaleByPriority(priority) {
        const minPriority = Label.MIN_PRIORITY;
        const maxPriority = Label.MAX_PRIORITY;
        const clampedPriority = Math.min(Math.max(priority, minPriority), maxPriority);
        const normalized = (clampedPriority - minPriority) / (maxPriority - minPriority);
        const range = Label.MAX_FONT_SCALE - Label.MIN_FONT_SCALE;
        return Label.MIN_FONT_SCALE + normalized * range;
    }

    static setPriority(labelObject, priority, highlighted) {
        if (!labelObject || !labelObject.isCSS2DObject) {
            return;
        }

        const normalizedPriority = Math.round(priority);
        labelObject.renderOrder = normalizedPriority;
        labelObject.userData.priority = normalizedPriority;

        if (labelObject.element) {
            labelObject.element.style.zIndex = String(normalizedPriority);
            labelObject.renderOrder = normalizedPriority;
            labelObject.element.style.fontSize = `${Label.getFontScaleByPriority(normalizedPriority)}em`;
            labelObject.element.style.color = highlighted ? `#ff0000` : `#ffffff`;
        }
    }

    static updateVisibility(root, camera, maxDistance = 45) {
        if (!root || !camera) {
            return;
        }

        const maxDistanceSquared = maxDistance * maxDistance;
        const cameraPosition = Label._cameraPosition;
        const worldPosition = Label._worldPosition;

        camera.getWorldPosition(cameraPosition);

        root.traverse((node) => {
            if (!node.isCSS2DObject || !node.userData?.isShopLabel) {
                return;
            }

            node.getWorldPosition(worldPosition);
            const distanceSquared = cameraPosition.distanceToSquared(worldPosition);
            node.visible = distanceSquared <= maxDistanceSquared;
        });
    }
}

Label._cameraPosition = new Vector3();
Label._worldPosition = new Vector3();