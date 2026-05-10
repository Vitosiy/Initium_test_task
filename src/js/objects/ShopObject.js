import * as THREE from "three";
import {CSS2DObject} from "three/examples/jsm/renderers/CSS2DRenderer.js";
import Label from "../geometry/Label";
import ShopGeometry from "../geometry/ShopGeometry";

//Создаёт 3D объект магазина: геометрия, материал, название над ним, окно информации.
export default class ShopObject {
    static HIGHLIGHT_COLOR = new THREE.Color(0xffffff);
    static HIGHLIGHT_INTENSITY = 0.35;
    static SHOPS_HEIGHT = 2;

    static create(shop) {
        const geometry = ShopGeometry.create(shop, ShopObject.SHOPS_HEIGHT);
        const material = new THREE.MeshStandardMaterial({color: shop.color});
        const mesh = new THREE.Mesh(geometry, material);
        const label = Label.create(shop.name, shop.priority);
        const infoBubble = ShopObject.createInfoBubble(shop);

        mesh.name = shop.id;
        mesh.position.set(shop.position.x, 0.5, shop.position.z);
        mesh.userData.shop = shop;
        mesh.userData.label = label;
        mesh.userData.infoBubble = infoBubble;
        mesh.userData.basePriority = shop.priority;
        mesh.userData.isHighlighted = false;
        mesh.add(label);
        mesh.add(infoBubble);

        return mesh;
    }

    static setHighlighted(mesh, highlighted) {
        if (!mesh || !mesh.material) {
            return;
        }

        mesh.userData.isHighlighted = highlighted;
        mesh.material.emissive = highlighted ? ShopObject.HIGHLIGHT_COLOR : new THREE.Color(0x000000);
        mesh.material.emissiveIntensity = highlighted ? ShopObject.HIGHLIGHT_INTENSITY : 0;
    }

    static setPriority(mesh, priority, highlighted) {
        if (!mesh || !mesh.userData?.label) {
            return;
        }

        Label.setPriority(mesh.userData.label, priority, highlighted);
    }

    static applyInteractionState(mesh, {selected = false, hovered = false} = {}) {
        if (!mesh || !mesh.userData?.shop) {
            return;
        }

        const isActive = selected || hovered;
        const nextPriority = isActive ? Label.MAX_PRIORITY : (mesh.userData.basePriority ?? mesh.userData.shop.priority);

        ShopObject.setHighlighted(mesh, isActive);
        ShopObject.setPriority(mesh, nextPriority, isActive);
        ShopObject.setInfoBubbleVisible(mesh, selected);
    }

    static createInfoBubble(shop) {
        const element = document.createElement("div");
        element.className = "shop-info-bubble";
        element.innerHTML = `
            <div><strong>${shop.name}</strong></div>
            <div>ID: ${shop.id}</div>
            <div>Size: ${shop.width} x ${shop.depth}</div>
            <div>Priority: ${shop.priority}</div>
        `;

        const bubble = new CSS2DObject(element);
        bubble.renderOrder = Infinity;
        bubble.position.set(shop.width / 2 + 1.2, 1.6, 0);

        bubble.visible = false;
        bubble.userData.isShopInfoBubble = true;
        bubble.userData.priority = 1000;
        return bubble;
    }

    static setInfoBubbleVisible(mesh, visible) {
        if (!mesh || !mesh.userData?.infoBubble) {
            return;
        }

        mesh.userData.infoBubble.visible = visible;
    }
}
