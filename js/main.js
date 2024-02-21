import * as Manager from "./SceneManager.js";

document.getElementById("gameInfo").style.visibility = "visible";
var gameTextElement = document.getElementById("gameText");
gameTextElement.textContent = "Zasady gry:";
gameTextElement.innerHTML += "<br>";
gameTextElement.innerHTML += "Gracz czerwony wbija bile białe z kolorowym paskiem, a gracz niebieski wbija bile jednolitego koloru. Jeżeli któryś z graczy wbije bile przeciwnika, to jego przeciwnik musi wbic o jedną bile mniej.";
gameTextElement.innerHTML += "<br>";
gameTextElement.innerHTML += "<br>";
gameTextElement.innerHTML += "Jeżeli któryś z graczy wbije bilę czarną przed pozyskaniem wszystkich swoich bil, to gra się kończy, a przegrywa gracz, który ją wbił.";
gameTextElement.innerHTML += "<br>";
gameTextElement.innerHTML += "<br>";

gameTextElement.style.position = "relative";
gameTextElement.style.top = "-20%";
gameTextElement.style.margin = "10%";

Ammo().then(function (AmmoLib) {
  Ammo = AmmoLib;
  const main = new Manager.SceneManager(Ammo);
    function render() {
      requestAnimationFrame(render);
      main.update();
    }
    render();
});
