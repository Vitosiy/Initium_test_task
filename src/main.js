import View3DRender from "./js/views/View3DRender.js";

export function start() {
    const scene3D = new View3DRender(document.body);
    scene3D.start();
}
