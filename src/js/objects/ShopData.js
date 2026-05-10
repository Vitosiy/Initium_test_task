
//Генерирует информацию о магазине: название, размеры, цвет и приоритет (на основе площади магазина).
export default class ShopData {
    constructor(shopNumber) {
        this.id = `shop_${String(shopNumber).padStart(3, '0')}`;
        this.name = this.getRandomShopName();
        this.width = this.getRandomInt(1, 10);
        this.depth = this.getRandomInt(1, 10);
        this.color = this.getRandomHexColor();
        this.priority = this.getPriority();
    }

    getRandomShopName() {
        const allowedSymbolPattern = /[a-z ]/;
        const nameLength = this.getRandomInt(5, 30);
        let name = '';

        for (let i = 0; i < nameLength; i += 1) {
            name += this.getRandomAlphabetSymbol(allowedSymbolPattern);
        }

        return name.trim() || 'shop';
    }

    getPriority() {
        return this.width * this.depth;
    }

    getRandomAlphabetSymbol(allowedSymbolPattern) {
        while (true) {
            const code = this.getRandomInt(32, 122);
            const symbol = String.fromCharCode(code);

            if (allowedSymbolPattern.test(symbol)) {
                return symbol;
            }
        }
    }

    getRandomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    getRandomHexColor() {
        let color = '#000000';

        while (color === '#000000' || color === '#ffffff') {
            const value = Math.floor(Math.random() * 0xffffff);
            color = `#${value.toString(16).padStart(6, '0')}`;
        }

        return color;
    }
}