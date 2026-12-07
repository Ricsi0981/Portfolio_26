

//doboz1 - 
//minden doboz kerekedjen le random %-ban (20 és 50% között) 👍
 
//doboz2 - 
//egy tömbbe írj be 3-5 színt és kattintásra a doboz ezek közül kapjon meg egyet 👍
 
//doboz3 - 
//ha a doboz fölé húzom az egeret, kapja meg a "hidden" stílust, 2 másodperc múlva jelenjen meg újra👍
 
//doboz9 
//submit eseményre íródjon ki a szövegdobozba írt szám értéke+1
 
//doboz8 
//kattintásra a doboz ugorjon el a jobb felső sarokba, új kattintásra vissza



let doboz1=document.getElementById("element-one");
let doboz2=document.getElementById("element-two")
let doboz3=document.getElementById("element-three")
let tomb1=["red","blue","yellow","green","purple"];







//elso feladat
doboz1.onclick=function(){
    let random=Math.floor(Math.random()*31)+20; //
    let korok=document.querySelectorAll(".shape");
    console.log(random)

    for(let kor of korok){
        kor.style.borderRadius=random+"%";
    }
}
//masodik feladat




doboz2.onclick=function(){
    let randomIndex=Math.floor(Math.random()*tomb1.length);
    doboz2.style.backgroundColor=tomb1[randomIndex];
}


//harmadik feladat
doboz3.onmouseover=function(){
    doboz3.classList.add("hidden");

    console.log("eltunt");

    setTimeout(()=>{
        doboz3.classList.remove("hidden");
    },  2000);
}


