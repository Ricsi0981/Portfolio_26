let kep1 = document.getElementById("kep1");
let szp = document.getElementById("szp");
let szm = document.getElementById("szm");
let mp = document.getElementById("mp");
let mm = document.getElementById("mm");
let szinez = document.getElementById("szinez");

console.log("elindultam");
console.log(kep1);

szp.onclick = function () {
  console.log("szélesíteni fogok");
  kep1.style.width = "300px";
};

szp.onclick = function () {
  console.log("szélesíteni fogok");
  kep1.style.width = "300px";
};

szm.onclick = function () {
  console.log("szűkíteni fogok");
  kep1.style.width = "100px";
};

mp.onclick = function () {
  console.log("nagyítani fogok");
  kep1.style.height = "300px";
};

mm.onclick = function () {
  console.log("kicsinyíteni fogok");
  kep1.style.height = "100px";
};

szinez.onclick = function () {
  console.log("színezni fogok");
};
