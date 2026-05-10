import * as THREE from 'three';
import ShopData from '../objects/ShopData';

//Класс генерации сетки магазинов
export default class ShopsManager {
    constructor(count = 100, packOptions = {}) {
        this.shops = this.createShops(count);
        this.shopsGrid = []

        //Можно дополнительно отсортировать по ширине, но мне не нравится, как это выглядит на сцене
        //this.shops = this.shops.sort((a, b) => b.width - a.width)

        this.shops = this.packShops(packOptions);
    }

    createShops(count) {
        return Array.from({ length: count }, (_, index) => new ShopData(index + 1));
    }

    //Упаковка списка магазинов
    packShops({ gap = 1, columns, rowGap = gap } = {}) {
        if (this.shops.length === 0) {
            return this.shops;
        }

        //Балансировка строк по кол-ву магазинов
        const rowCount = this.getRowCount(columns);
        const rows = this.createBalancedRows(rowCount);
        //

        //Вычисляем максимальную глубину для каждой строки
        const rowDepths = rows.map((row) => Math.max(...row.map((shop) => shop.depth)));

        //Вычисляем полную длину каждой строки с учётом минимального(переданного) зазора
        const rowLengthsWithMinGap = rows.map((row) => {
            const widthsSum = row.reduce((sum, shop) => sum + shop.width, 0);
            const gapsCount = Math.max(0, row.length - 1);

            return widthsSum + gapsCount * gap;
        });

        //Находим наиболее длинную строку, и используем её, как максимальную ширину сетки магазинов на рендере,
        //т.е. по ней будут выравниваться все остальные строки.
        const targetRowLength = Math.max(...rowLengthsWithMinGap);
        //Суммарная глубина сетки магазинов
        const totalDepth = rowDepths.reduce((sum, depth) => sum + depth + rowGap, 0) - rowGap;
        //Старт размещения строк по Z
        let currentZ = -totalDepth / 2;

        //Выравнивание всех строк по самой длинной, с целью получить максимально приближенный к квадрату и визуально
        //выравненный рендер сетки магазинов. Достигается путём перерасчета отступов между магазинами в строке.
        //Центрируется сетка относительно координаты (0,0).
        rows.forEach((row, rowIndex) => {
            const rowDepth = rowDepths[rowIndex];
            const rowCenterZ = currentZ + rowDepth / 2;
            const rowWidthsSum = row.reduce((sum, shop) => sum + shop.width, 0);
            const gapsCount = Math.max(0, row.length - 1);
            const dynamicGap = gapsCount > 0 ? (targetRowLength - rowWidthsSum) / gapsCount : 0;
            let currentX = -targetRowLength / 2;

            row.forEach((shop, index) => {
                const x = currentX + shop.width / 2;
                shop.position = new THREE.Vector3(x, 0, rowCenterZ);
                shop.rowGap = dynamicGap;
                shop.rowIndex = rowIndex;
                currentX += shop.width;

                if (index < row.length - 1) {
                    currentX += dynamicGap;
                }
            });

            currentZ += rowDepth + rowGap;
        });
        this.shopsGrid = rows.slice();

        return this.shops;
    }

    //Вычисляем кол-во строк для расположения на сцене.
    //По-умолчанию, берем квадратный корень из кол-ва магазинов, чтоб получить приблизительно квадратную форму
    //совокупно выведенных объектов.
    getRowCount(columns) {
        if (columns) {
            return Math.max(1, Math.ceil(this.shops.length / columns));
        }

        return Math.max(1, Math.floor(Math.sqrt(this.shops.length)));
    }

    //Заполняем магазины по строкам, при этом учитывая остатки, распределяя их в строки - не более 1-го дополнительного
    //магазина в строке.
    createBalancedRows(rowCount) {
        const rows = [];
        const baseSize = Math.floor(this.shops.length / rowCount);
        const remainder = this.shops.length % rowCount;
        let startIndex = 0;

        for (let rowIndex = 0; rowIndex < rowCount; rowIndex += 1) {
            const rowSize = baseSize + (rowIndex < remainder ? 1 : 0);
            rows.push(this.shops.slice(startIndex, startIndex + rowSize));
            startIndex += rowSize;
        }

        return rows;
    }

    getShops() {
        return this.shops;
    }
}