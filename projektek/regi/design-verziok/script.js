console.log("Elindult a program");
const button1 = document.getElementById("button1");
const button2 = document.getElementById("button2");
const button3 = document.getElementById("button3");
const slider = document.getElementById("slider");
const p = document.getElementById("p");
const kep = document.getElementById("kep");

button1.onclick = function () {
  console.log("Első gomb megnyomva");
  p.style.color = "red";
  p.style.fontSize = "50" + "px";
  p.style.backgroundColor = "yellow";
};

button2.onclick = function () {
  console.log("Második gomb megnyomva");
  p.style.color = "blue";
  p.style.fontSize = "20" + "px";
  p.style.backgroundColor = "";
};

button3.onclick = function () {
  console.log("Harmadik gomb megnyomva");
};

slider.oninput = function () {
  console.log(slider.value);
  kep.style.width = slider.value + "px";
};
