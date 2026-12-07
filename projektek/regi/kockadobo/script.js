let kocka=["alma","nyuszia","fdgdfgadfgdgf"];
 
let dob1=document.getElementById("dob1");
let dob=document.getElementById("dob");
let kep1=document.getElementById("kep1");
let kep2=document.getElementById("kep2");
let osszeg=document.getElementById("osszeg");
 
let mentes=[0,0,0,0,0,0,0,0,0,0,0];
let oszlopok=[];
oszlopok=document.querySelectorAll(".oszlop");
console.log(oszlopok);
 
 
dob1.onclick=function(){
    console.log("megnyomtad a gombot");
    let random1=Math.floor(Math.random()*6)+1;
    let random2=Math.floor(Math.random()*6)+1;
    console.log("1. kocka:",random1," 2. kocka",random2);
   
    let nev1="kockak/k"+random1+".gif";
    kep1.src=nev1;
    let nev2="kockak/k"+random2+".gif";
    kep2.src=nev2;
 
    let ossz=random1+random2;
    osszeg.innerHTML="Eredmény: "+ossz;
    mentes[ossz-2]=mentes[ossz-2]+1;
    console.log(mentes);
 
    diagram();
    console.log(nev1,nev2);
 
}
 
 
function diagram(){
    //kapcsolat a dobással
 
    console.log("elindul a függvény");
    index=0;
    //div-ek height-ját állítom
for (oszlop of oszlopok){
    oszlop.style.height=mentes[index]*20+"px";
    index++;
 
}

}