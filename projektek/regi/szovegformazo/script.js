document.getElementById("gomb1").onclick = function () {
  console.log("2+2", 2 + 2);
};

document.getElementById("gomb2").onclick = function () {
  console.log("Szinezve: pirosra");
  document.getElementById("text").style.color = "red";
};

document.getElementById("gomb3").onclick = function () {
  console.log("Nagyitva");
  document.getElementById("text").style.fontSize = "500px";
};
