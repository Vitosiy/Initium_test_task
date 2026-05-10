import * as THREE from "three";
import {OrbitControls} from "three/examples/jsm/controls/OrbitControls.js";
import Label from "../geometry/Label";
import SceneManager from "../managers/SceneManager";
import UI from "./UI";
import SelectManager from "../managers/SelectManager";

export default class View3DRender {
    constructor(container = document.body) {
        this.container = container;
        this.frustumSize = 20;
        this.perspectiveFov = 60;
        this.cameraType = "perspective";
        this.maxLabelDistance = 50;

        this.cameraSwitching = false;
        this.cameraSwitchState = {
            duration: 2000,
            startTime: 0,

            fromPos: new THREE.Vector3(),
            toPos: new THREE.Vector3(),

            fromQuat: new THREE.Quaternion(),
            toQuat: new THREE.Quaternion(),

            targetCamera: null
        }

        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0xa87840);

        this.camera = this.createPerspectiveCamera();
        this.renderer = this.createRenderer();
        this.labelRenderer = Label.createRenderer(this.container);
        this.controls = this.createControls();
        this.ui = new UI(this.container, this.cameraType);

        this.addLights();
        this.addHelpers();

        this.handleResize = this.handleResize.bind(this);
        this.handleKeyDown = this.handleKeyDown.bind(this);
        this.animate = this.animate.bind(this);
        this.sceneManager = new SceneManager(this.scene);
        this.selectManager = new SelectManager(this);
    }

    createOrthographicCamera(position = new THREE.Vector3(0, 15, 0), target = new THREE.Vector3(0, 0,0)) {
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
        camera.lookAt(target);
        return camera;
    }

    createPerspectiveCamera(position = new THREE.Vector3(10, 15, 10), target = new THREE.Vector3(0, 0,0)) {
        const camera = new THREE.PerspectiveCamera(
            this.perspectiveFov,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );
        camera.position.copy(position);
        camera.lookAt(target);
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

    updateCameraModeIndicator() {
        if (!this.ui) {
            return;
        }
        this.ui.updateCameraModeIndicator(this.cameraType);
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
        const gridSize = 120;
        const ground = new THREE.Mesh(
            new THREE.PlaneGeometry(gridSize, gridSize),
            new THREE.MeshStandardMaterial({
                color: 0xf2dec7,
                roughness: 0.95,
                metalness: 0,
                side: THREE.DoubleSide,
            })
        );
        ground.rotation.x = -Math.PI / 2;
        ground.position.y = -0.01;
        this.scene.add(ground);

        //Выключил отображение сетки, чтобы не портила вид
        /*const axesHelper = new THREE.AxesHelper(gridSize/10);
        this.scene.add(axesHelper);

        const grid = new THREE.GridHelper(gridSize, gridSize, 0x999999, 0xcccccc);
        this.scene.add(grid);*/
    }

    switchCamera() {

        if(this.cameraSwitching)
            return

        this.cameraSwitching = true;
        this.cameraSwitchState.startTime = performance.now()
        this.cameraSwitchState.fromPos.copy(this.camera.position)
        this.cameraSwitchState.fromQuat.copy(this.camera.quaternion)

        const currentTarget = this.controls.target.clone();

        if (this.cameraType === "orthographic") {
            const perspectiveCamera = this.createPerspectiveCamera();
            this.cameraType = "perspective";
            this.controls.maxPolarAngle = Math.PI;

            this.cameraSwitchState.targetCamera = perspectiveCamera

            this.cameraSwitchState.toPos.set(10, 15, 10)

            const tempCamera = perspectiveCamera.clone()

            tempCamera.position.copy(this.cameraSwitchState.toPos)
            tempCamera.lookAt(currentTarget)

            this.cameraSwitchState.toQuat.copy(tempCamera.quaternion)

        } else {
            const orthoCamera = this.createOrthographicCamera();
            this.cameraType = "orthographic";

            this.cameraSwitchState.targetCamera = orthoCamera

            this.cameraSwitchState.toPos.set(0, 15, 0)

            // create temp camera to get target quaternion
            const tempCamera = orthoCamera.clone()

            tempCamera.position.copy(this.cameraSwitchState.toPos)
            tempCamera.lookAt(0, 0, 0)

            this.cameraSwitchState.toQuat.copy(tempCamera.quaternion)
        }

        this.updateCameraModeIndicator();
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
        this.labelRenderer.setSize(window.innerWidth, window.innerHeight);
    }

    handleKeyDown(event) {
        if (event.code === "Space") {
            this.switchCamera();
        }
    }

    animate() {
        requestAnimationFrame(this.animate);

        if (this.cameraSwitching) {
            const elapsed = performance.now() - this.cameraSwitchState.startTime

            let t = elapsed / this.cameraSwitchState.duration

            t = Math.min(t, 1)

            // smoothstep easing
            t = t * t * (3 - 2 * t)

            // interpolate position
            this.camera.position.lerpVectors(
                this.cameraSwitchState.fromPos,
                this.cameraSwitchState.toPos,
                t
            )

            // interpolate rotation
            this.camera.quaternion.slerpQuaternions(
                this.cameraSwitchState.fromQuat,
                this.cameraSwitchState.toQuat,
                t
            )

            this.camera.updateMatrixWorld()

            // finish
            if (t >= 1) {
                this.cameraSwitching = false
                this.camera = this.cameraSwitchState.targetCamera

                // sync final transform
                this.camera.position.copy(this.cameraSwitchState.toPos)
                this.camera.quaternion.copy(this.cameraSwitchState.toQuat)

                // reconnect controls
                this.controls.object = this.camera

                if(this.cameraType === "orthographic") {
                    this.controls.maxPolarAngle = 0;
                }

                this.handleResize();
            }
        }

        this.controls.update();
        Label.updateVisibility(this.sceneManager.group, this.camera, this.maxLabelDistance);
        this.renderer.render(this.scene, this.camera);
        this.labelRenderer.render(this.scene, this.camera);
    }

    start() {
        this.sceneManager.buildShops();
        window.addEventListener("resize", this.handleResize);
        window.addEventListener("keydown", this.handleKeyDown);
        this.animate();
    }
}
