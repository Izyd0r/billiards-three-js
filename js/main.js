import * as Manager from "./SceneManager.js";

Ammo().then(function (AmmoLib) {
  Ammo = AmmoLib;
  const main = new Manager.SceneManager(Ammo);

  function render() {
    requestAnimationFrame(render);
    main.update();
  }
  render();
});