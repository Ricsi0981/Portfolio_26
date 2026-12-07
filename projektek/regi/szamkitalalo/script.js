//működés tesztelése
console.log("elindultam");
//sorsol nevű fv meghívása
//
const gomb = document.getElementById("gomb");
const tipp = document.getElementById("tipp");
const valasz = document.getElementById("valasz");
const sorsolas = document.getElementById("sorsolas");

let szamlalo = 0;
//
console.log(gomb, tipp, valasz);
let randomSzam;

function sorsol() {
  console.log("sorsolás megkezdődött");
  randomSzam = Math.floor(Math.random() * 100) + 1;
  console.log(randomSzam);
}

sorsolas.onclick = function () {
  sorsol();
};

gomb.onclick = function () {
  szamlalo++;
  console.log("tippelés");

  const egyikSzam = randomSzam;
  const masikSzam = Number(tipp.value);
  console.log(egyikSzam, masikSzam);

  if (masikSzam < egyikSzam) {
    console.log("Mondj nagyobbat");
    valasz.innerHTML = "Mondj nagyobbat";
  } else if (masikSzam > egyikSzam) {
    console.log("Mondj kisebbet");
    valasz.innerHTML = "Mondj kisebbet";
  } else {
    console.log("Eltaláltad.");
    valasz.innerHTML = "Eltaláltad " + szamlalo + " próbálkozásbol";
  }
};
