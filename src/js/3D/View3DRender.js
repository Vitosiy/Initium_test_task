import * as THREE from "three";
import {OrbitControls} from "three/examples/jsm/controls/OrbitControls.js";

export class View3DRender {
    constructor(container = document.body) {
        this.container = container;
        this.frustumSize = 20;
        this.perspectiveFov = 60;
        this.cameraType = "perspective";

        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0xffffff);

        this.camera = this.createPerspectiveCamera();
        this.renderer = this.createRenderer();
        this.controls = this.createControls();
        this.cameraModeIndicator = this.createCameraModeIndicator();

        this.addLights();
        this.addHelpers();

        this.handleResize = this.handleResize.bind(this);
        this.handleKeyDown = this.handleKeyDown.bind(this);
        this.animate = this.animate.bind(this);
    }

    createOrthographicCamera(position = new THREE.Vector3(8, 8, 8)) {
        const aspect = window.innerWidth / window.innerHeight;
        const camera = new THREE.OrthographicCamera(
            (-this.frustumSize * aspect) / 2,
            (this.frustumSize * aspect) / 2,
            this.frustumSize / 2,
            -this.frustumSize / 2,
            0.1,
            1000
        );

        camera.position.copy(position);
        camera.lookAt(0, 0, 0);
        return camera;
    }

    createPerspectiveCamera(position = new THREE.Vector3(8, 8, 8)) {
        const camera = new THREE.PerspectiveCamera(
            this.perspectiveFov,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );
        camera.position.copy(position);
        camera.lookAt(0, 0, 0);
        return camera;
    }

    createRenderer() {
        const renderer = new THREE.WebGLRenderer({antialias: true});
        renderer.setPixelRatio(window.devicePixelRatio);
        renderer.setSize(window.innerWidth, window.innerHeight);
        this.container.appendChild(renderer.domElement);
        return renderer;
    }

    createControls() {
        const controls = new OrbitControls(this.camera, this.renderer.domElement);
        controls.enableDamping = false;
        controls.target.set(0, 0, 0);
        controls.update();
        return controls;
    }

    createCameraModeIndicator() {
        const indicator = document.createElement("div");
        indicator.className = "camera-mode-indicator";
        this.container.appendChild(indicator);
        this.updateCameraModeIndicator();
        return indicator;
    }

    updateCameraModeIndicator() {
        if (!this.cameraModeIndicator) {
            return;
        }

        const label = this.cameraType === "perspective" ? "PERSPECTIVE" : "ORTHOGRAPHIC";
        this.cameraModeIndicator.textContent = `Camera: ${label} (C)`;
    }

    addLights() {
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
        this.scene.add(ambientLight);

        const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
        directionalLight.position.set(5, 10, 7.5);
        this.scene.add(directionalLight);

        this.directionalLight = directionalLight;
    }

    addHelpers() {
        const axesHelper = new THREE.AxesHelper(2);
        this.scene.add(axesHelper);

        const grid = new THREE.GridHelper(20, 20, 0x999999, 0xcccccc);
        this.scene.add(grid);
    }

    switchCamera() {
        const currentPosition = this.camera.position.clone();

        if (this.cameraType === "orthographic") {
            this.camera = this.createPerspectiveCamera(currentPosition);
            this.cameraType = "perspective";
        } else {
            this.camera = this.createOrthographicCamera(currentPosition);
            this.cameraType = "orthographic";
        }

        this.controls.object = this.camera;
        this.controls.update();
        this.updateCameraModeIndicator();
        this.handleResize();
    }

    handleResize() {
        const resizedAspect = window.innerWidth / window.innerHeight;

        if (this.cameraType === "orthographic") {
            this.camera.left = (-this.frustumSize * resizedAspect) / 2;
            this.camera.right = (this.frustumSize * resizedAspect) / 2;
            this.camera.top = this.frustumSize / 2;
            this.camera.bottom = -this.frustumSize / 2;
        } else {
            this.camera.aspect = resizedAspect;
        }

        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    handleKeyDown(event) {
        if (event.code === "KeyC") {
            this.switchCamera();
        }
    }

    animate() {
        requestAnimationFrame(this.animate);
        this.controls.update();
        this.renderer.render(this.scene, this.camera);
    }

    start() {
        window.addEventListener("resize", this.handleResize);
        window.addEventListener("keydown", this.handleKeyDown);
        this.animate();
    }
}
