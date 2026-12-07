console.log("PROGRAM MUKODIK")

let listaz=document.getElementById("listaz")
let random=document.getElementById("random")
let cucc=document.getElementById("cucc")

let template= ``;

let filmcim=["Másnaposok","Obsession","Backrooms","Michael"];
let filmplakat=["https://www.justwatch.com/images/poster/279668564/s718/masnaposok.jpg","https://th.bing.com/th/id/R.a1fe241b824b5fc34db0ffc25f782459?rik=32yAu1CNFTO3bg&riu=http%3a%2f%2fwww.impawards.com%2f2026%2fposters%2fobsession_ver9.jpg&ehk=OF5B8U5LI9cJSwaTrXr4yjK9JB5SVjNqJwVhpsaqWbs%3d&risl=&pid=ImgRaw&r=0","https://www.movieposters.com/cdn/shop/files/backrooms_eqaapibn.jpg?v=1776097790&width=1680","https://www.movieposters.com/cdn/shop/files/michael_dgawgtsd_d1135a1c-86de-461c-9507-142611cd78bf.jpg?v=1774901112&width=1680",]

let korhatar=[];

function kH(){
    for (i=0;i<filmcim.length;i++){
        console.log(i)
        hatar=Math.floor(Math.random()*18)+1
        console.log(hatar)
        korhatar.push(hatar)
    }
    console.log(korhatar)
}

kH();

listaz.onclick=function(){
    //létrehozom a templétet
    template=`Nyuszi ül a fűben`
    //berakom a htmlbe
    cucc.innerHTML=template
}