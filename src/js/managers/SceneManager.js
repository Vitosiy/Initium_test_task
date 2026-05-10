import * as THREE from "three";
import ShopObject from "../objects/ShopObject";
import ShopsManager from "./ShopsManager";

//Класс создания объектов на 3D сцене из сгенерированного списка.
//В текущей реализации, создаёт отельный объект на каждый магазин.
export default class SceneManager {

    static DEFAULT_SHOPS_COUNT = 100;

    constructor(scene, options = {}) {
        this.scene = scene;
        this.group = new THREE.Group();
        this.group.name = "shops-group";

        this.shopCount = options.shopCount ?? SceneManager.DEFAULT_SHOPS_COUNT;
        this.packOptions = options.packOptions ?? {};
        this.shopsManager = new ShopsManager(this.shopCount, this.packOptions);
    }

    buildShops() {
        this.clear();
        const shops = this.shopsManager.getShops();

        shops.forEach((shop) => {
            const mesh = this.createShopMesh(shop);
            this.group.add(mesh);
        });

        this.scene.add(this.group);
        return this.group;
    }

    createShopMesh(shop) {
        return ShopObject.create(shop);
    }

    clear() {
        this.group.children.forEach((child) => {
            if (child.geometry) {
                child.geometry.dispose();
            }

            if (child.material) {
                child.material.dispose();
            }
        });

        this.group.clear();
        this.scene.remove(this.group);
    }
}
