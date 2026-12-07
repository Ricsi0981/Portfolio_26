const cim = document.getElementById("cim");
const szoveg = document.getElementById("szoveg");
const kep = document.getElementById("kep");
const gomb_sz = document.getElementById("gomb_sz");
const gomb_k = document.getElementById("gomb_k");

console.log("Elindult a program!!!");

let kepek = ["sarki_roka.jfif", "alligator.webp", "pelikan.webp"];
let cimek = ["Sarki róka", "Pelikán", "Aligátor"];
let szovegek = [
  "A sarki róka (Vulpes lagopus, Alopex lagopus) az Északi-sarkvidék szép fehér, a hóban kiváló rejtőszínű bundájáról ismert ragadozója a kutyafélék (Canidae) családjából. Egyes rendszertanok szerint nemének egyetlen faja; mások a Vulpes, illetve a Canis nembe sorolják.",
  "A pelikán nagy testű vízimadár, jellegzetes hatalmas csőrével és torkán lévő „zacskójával”. Főleg halakkal táplálkozik, gyakran csapatban vadászik, és sokszor látni, ahogy a víz fölött siklik vagy a parton pihen.",
  "Az aligátor egy nagytestű hüllő, amely főleg édesvízi mocsarakban, tavakban és folyókban él. Erős állkapcsa és páncélszerű bőre miatt igazi túlélő, és általában lesből támad a zsákmányára.",
];

gomb_sz.onclick = function () {
  console.log("Random szövegg");

  let i = Math.floor(Math.random() * szovegek.length);
  console.log("Index:", i);

  cim.innerHTML = cimek[i];
  szoveg.innerHTML = szovegek[i];
};

gomb_k.onclick = function () {
  console.log("Random kép");

  let i = Math.floor(Math.random() * kepek.length);
  console.log("Index:", i);

  kep.src = kepek[i];
};
