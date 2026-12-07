console.log("elindultam");
const gomb = document.getElementById("gomb");
const kep = document.getElementById("kep");
const felirat = document.getElementById("felirat");
const kepbe = document.getElementById("kepbe");
const szovegbe = document.getElementById("szovegbe");
const bal = document.getElementById("bal");
const jobb = document.getElementById("jobb");
const mentes = document.getElementById("mentes");
const random = document.getElementById("random");

let kepek = [""];
let cimek = ["Aranyos cica"];

gomb.onclick = function () {
  console.log("megnyomtál");
  console.log(kepbe.value);
  kep.src = kepbe.value;
  felirat.innerHTML = szovegbe.value;
};

let cimek = ["https://d2zp5xs5cp8zlg.cloudfront.net/image-83814-800.jpg"];
let kepek = ["Aranyos cica"];

mentes.onclick = function () {
  console.log("mentes elkezdődött.");
  kepek.push();
  cimek.push(szovegbe.value);
  console.log(cimek);
};

random.onclick = function () {
  console.log("random kép");
  console.log(Math.floor(Math.random() * 3));
  kep.src = kepek[Math.floor(Math.random() * 3)];
  kep.style.width = "300px";
};
