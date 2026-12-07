let elem1=document.getElementById("element-one");
let elem2=document.getElementById("element-two")
let elem3=document.getElementById("element-three")
let elem4=document.getElementById("element-four");
let kapcsolo = false;





/*1. doboz:
3 másodperc múlva változzon meg a doboz mérete.
*/
window.onload=function(){
    console.log("megnyomtál")
    setTimeout(() => {
        
        elem1.style.width= "99%"


    }, 3000);  
} 



/*
2. doboz:
Kattintásra váltson feketére a háttér és fehérre a szövegszín , majd következő kattintásra fordítva és ezt ismételgesse!
*/

elem2.onclick = function () {
    if (elem2.style.backgroundColor === "black") {
        elem2.style.backgroundColor = "white";
        elem2.style.color = "black";
    } else {
        elem2.style.backgroundColor = "black";
        elem2.style.color = "white";
    }
}


/*
4. doboz:
Írj egy CSS class-t, amely a saját neved viseli. 
Fölé vitelre a doboz kapja meg ezt a stílust, lehúzásra vedd le róla!
*/


elem4.onmouseover = function () {
    elem4.classList.add("ricsi");
    kapcsolo = true;
    console.log(kapcsolo);
};

elem4.onmouseleave = function () {
    elem4.classList.remove("ricsi");
    kapcsolo = false;
    console.log(kapcsolo)
}