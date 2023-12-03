import Canvas from "./canvas.js";

const Main = new Canvas();

function animate() {
  requestAnimationFrame(animate);
  Main.update();
  Main.input();
}
animate();
