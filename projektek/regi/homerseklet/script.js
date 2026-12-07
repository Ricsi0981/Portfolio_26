let kocka=["alma","nyuszia","fdgdfgadfgdgf"];
 
let dob1=document.getElementById("dob1");
let osszeg=document.getElementById("osszeg");
let datum=document.getElementById("datum");
 

let mentes=[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0];
let oszlopok=[];
oszlopok=document.querySelectorAll(".oszlop");
console.log(oszlopok);

let nap = 1;
 
dob1.onclick=function(){
    if(nap > 30){
        console.log("január vége");
        alert("január vége");
        return;
    }

    console.log("megnyomtad a gombot");

    let temp = Math.floor(Math.random() * 11) - 5;
    console.log("Nap:", nap, " Hőmérséklet:", temp);
   
    datum.innerHTML = "Dátum: Január " + nap + ".";
    osszeg.innerHTML = "Hőmérséklet: " + temp + "°C";
    

    mentes[nap - 1] = temp;
    console.log(mentes);
 
    diagram();

    if(nap === 30){
        console.log("január vége");
    }
    
    nap++;
}
 
function diagram(){
    console.log("elindul a függvény");
    index=0;
    

    for (oszlop of oszlopok){

        if (index < nap) {

            oszlop.style.top = (mentes[index] + 0) * 20 + "px";
            console.log( oszlop.style.top)
        } else {
            
            console.log("nem")
        }
        index++;
    }
}