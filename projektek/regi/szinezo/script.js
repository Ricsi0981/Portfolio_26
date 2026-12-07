const gomb = document.getElementById("gomb");
const kocka = document.getElementById("kocka");
const szin = document.getElementById("szin");
const gomb2 = document.getElementById("gomb2");
const méret = document.getElementById("méret");
const kocka2 = document.getElementById("kocka2");
const szin2 = document.getElementById("szin2");

console.log("elindult a program");

gomb.onclick = function () {
  console.log(" gomb1 meg nyomva");
  // lekérdezem a beírt színt
  console.log(szin.value);
  //lementem egy változóba
  let ujSzin = szin.value;
  //átszínezem a kockát
  kocka.style.backgroundColor = ujSzin;
};

gomb2.onclick = function () {
  console.log("gomb2 megnyomva");
  console.log(méret.value);
  let ujMeret = méret.value;
  kocka2.style.width = ujMeret + "px";
  kocka2.style.height = ujMeret + "px";
};

szin2.oninput = function () {
  console.log("megnyomtad a gombot.");
  console.log(szin2.value);
  let ujszin2 = szin2.value;
  kocka.style.backgroundColor = ujszin2;
};
