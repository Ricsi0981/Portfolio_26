console.log("Elindult a program");
const text = document.getElementById("text");
const kep = document.getElementById("kep");
const x = document.getElementById("x");
const y = document.getElementById("y");
const torol = document.getElementById("torol");
const kiir = document.getElementById("kiir");

let szoveg = "nyuszi ül a fűben";

torol.onclick = function () {
  console.log("A törlés indul");
  text.innerHTML = "";
  text.innerHTML = "Audi";
};

kiir.onclick = function () {
  console.log("visszaírom");
  text.innerHTML = szoveg;
};

x.oninput = function () {
  console.log("x:", x.value);
  kep.style.width = x.value * 5 + "px";
};

y.oninput = function () {
  console.log("y:", y.value);
  kep.style.height = y.value * 5 + "px";
};
