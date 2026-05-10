import ShopObject from "../objects/ShopObject";
import * as THREE from "three";

//Класс управления интеракциями на 3D сцене
export default class SelectManager {
    constructor(scope) {
        this.scope = scope;
        this.raycaster = new THREE.Raycaster();
        this.pointer = new THREE.Vector2();
        this.hoveredShopMesh = null;
        this.selectedShopMesh = null;
        this.pointerDownPosition = new THREE.Vector2();
        this.isPointerDragging = false;
        this.dragThresholdPx = 5;
        this.handlePointerMove = this.handlePointerMove.bind(this);
        this.handlePointerDown = this.handlePointerDown.bind(this);
        this.handlePointerUp = this.handlePointerUp.bind(this);
        this.handlePointerLeave = this.handlePointerLeave.bind(this);


        this.scope.renderer.domElement.addEventListener("pointermove", this.handlePointerMove);
        this.scope.renderer.domElement.addEventListener("pointerdown", this.handlePointerDown);
        this.scope.renderer.domElement.addEventListener("pointerup", this.handlePointerUp);
        this.scope.renderer.domElement.addEventListener("pointerleave", this.handlePointerLeave);
    }

    getShopMeshFromPointerEvent(event) {
        const bounds = this.scope.renderer.domElement.getBoundingClientRect();
        this.pointer.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
        this.pointer.y = -((event.clientY - bounds.top) / bounds.height) * 2 + 1;

        this.raycaster.setFromCamera(this.pointer, this.scope.camera);
        const intersections = this.raycaster.intersectObjects(this.scope.sceneManager.group.children, false);
        return intersections.length > 0 ? intersections[0].object : null;
    }

    refreshShopInteraction(mesh) {
        if (!mesh) {
            return;
        }

        ShopObject.applyInteractionState(mesh, {
            selected: mesh === this.selectedShopMesh,
            hovered: mesh === this.hoveredShopMesh,
        });
    }

    setHoveredShopMesh(nextHoveredMesh) {
        if (this.hoveredShopMesh === nextHoveredMesh) {
            return;
        }

        const previousHoveredMesh = this.hoveredShopMesh;
        this.hoveredShopMesh = nextHoveredMesh;
        this.refreshShopInteraction(previousHoveredMesh);
        this.refreshShopInteraction(this.hoveredShopMesh);
    }

    setSelectedShopMesh(nextSelectedMesh) {
        if (this.selectedShopMesh === nextSelectedMesh) {
            return;
        }

        if(nextSelectedMesh)
            console.log(nextSelectedMesh.userData.shop)

        const previousSelectedMesh = this.selectedShopMesh;
        this.selectedShopMesh = nextSelectedMesh;
        this.refreshShopInteraction(previousSelectedMesh);
        this.refreshShopInteraction(this.selectedShopMesh);
    }

    handlePointerMove(event) {
        if ((event.buttons & 1) === 1) {
            const dx = event.clientX - this.pointerDownPosition.x;
            const dy = event.clientY - this.pointerDownPosition.y;
            if (Math.hypot(dx, dy) > this.dragThresholdPx) {
                this.isPointerDragging = true;
            }
        }

        const hoveredMesh = this.getShopMeshFromPointerEvent(event);
        this.setHoveredShopMesh(hoveredMesh);
    }

    handlePointerDown(event) {
        if (event.button !== 0) {
            return;
        }

        this.pointerDownPosition.set(event.clientX, event.clientY);
        this.isPointerDragging = false;
    }

    handlePointerUp(event) {
        if (event.button !== 0) {
            return;
        }

        if (this.isPointerDragging) {
            return;
        }

        const selectedMesh = this.getShopMeshFromPointerEvent(event);

        if (selectedMesh) {
            this.setSelectedShopMesh(selectedMesh);
            return;
        }

        this.setSelectedShopMesh(null);
    }

    handlePointerLeave() {
        this.setHoveredShopMesh(null);
    }
}