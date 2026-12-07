console.log("A program elindult")

let gomb = document.getElementById("gomb");
let cucc = document.getElementById("cucc");

let template=``;
let url="https://dog.ceo/api/breeds/image/random"


gomb.onclick=function(){
    console.log("nesze itt a képed")

    fetch(url)
  .then(response => response.json())
  .then(json => mentes(json))






}

function mentes(kutya){

    console.log(kutya.message)
    template=`
    <img src="${kutya.message}" alt="">



    `;
    cucc.innerHTML=template

    
}

