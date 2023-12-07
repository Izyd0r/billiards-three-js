import * as Manager from "./SceneManager.js"

const main = new Manager.SceneManager();

function render() {
  requestAnimationFrame(render);
  main.update();
}
render();