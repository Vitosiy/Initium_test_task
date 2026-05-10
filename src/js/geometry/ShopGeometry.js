import * as THREE from "three";

//Класс геометрии для магазина. По ТЗ - просто прямоугольники заданных размеров,
// в дальнейшем может быть усложнен для любой другой формы.
export default class ShopGeometry {
    static create(shop, height = 1) {
        return new THREE.BoxGeometry(shop.width, height, shop.depth);
    }
}
