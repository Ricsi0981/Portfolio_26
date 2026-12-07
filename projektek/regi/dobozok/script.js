let elem1=document.getElementById("element-one")
let elem2=document.getElementById("element-two")
let elem3=document.getElementById("element-three")
let elem4=document.getElementById("element-four")
let elem5=document.getElementById("element-five")
let elem6=document.getElementById("element-six")
let elem7=document.getElementById("element-seven")
let elem8=document.getElementById("element-eight")
let elem9=document.getElementById("element-nine")
let kapcsolo=false;
let korok=[];
let form6=document.getElementById("box-6")
let form9=document.getElementById("box-9")
 
 
elem1.onclick=function(){
    if (kapcsolo==false){
    elem1.classList.add("blur");
    kapcsolo=true;}
else{
    elem1.classList.remove("blur");
    kapcsolo=false;}
    console.log(kapcsolo);}
/*
2. doboz:
Ha az egérrel fölé megyünk változzon meg a háttérszíne pirosra, ha levesszük róla az egeret
változzon vissza az eredeti színére.
*/
elem2.onmouseover=function(){
    elem2.style.backgroundColor="red"}
elem2.onmouseleave=function(){
    elem2.style.backgroundColor="firebrick"}

    elem2.onclick=function(event){
        console.log(event)

    }
/*
3. doboz:
Dupla kattintással sorsoljon egy számot 1 és 20 között és módosítsa a kapott számmal a doboz tartalmát.
*/
elem3.ondblclick=function(){
    console.log("sorsolas")
    let random=Math.floor(Math.random()*20)+1;
    console.log(random)
    elem3.firstElementChild.innerHTML=random}
/*
4. doboz:
Kattintásra tűnjön el, majd egy 1 másodperces várakozás után ismét jelenjen meg.
*/
elem4.onclick=function(){
    console.log("eltunt")
    elem4.style.display="none"
    setTimeout(() => {
        elem4.style.visibility="visible"
    }, 3000);}
/*
5. doboz:
Kattintásra alakítsa kör alakúra az összes dobozt.
*/
elem5.onclick=function(){
    korok=document.querySelectorAll(".shape");
    console.log(korok);
    elem5.style.borderRadius="50%";
 
for (kor of korok){
    kor.style.borderRadius="50%";}
 
setTimeout(() => {
    for(kor of korok){
   kor.style.borderRadius="0%";}}, 5000);}
/*
6. doboz:
Form submit eseményre módosítsuk a doboz tartalmát az input mezőbe írt értékkel
*/
form6.onsubmit=function(event){
    console.log("megnyomtam",event.target.boxNumber.value);
    event.preventDefault();
    elem6.firstElementChild.innerHTML=event.target.boxNumber.value;
}
/*
7. doboz:
Keypress eseményre írjuk be a dobozba az adott karaktert, amit leütöttek
*/
document.onkeypress=function(event){
    console.log(event.key)
    elem7.firstElementChild.innerHTML+=event.key
}
/*
8. doboz:
Egérmozdítás eseményre írjuk be az egér pozíciójának x és y koordinátáját,
a következő séma szerint: "X: {x-koordináta}, Y: {y-koordináta}"
*/
document.onmousemove=function(event){
    console.log("megmozdult az eger", event.clientX,event.clientY)
    elem8.firstElementChild.innerHTML=`
    X: ${event.clientX}, Y: ${event.clientY}
    
    `;
 elem8.onclick=function(){
    elem8.classList.toggle("mozog")
 }
    elem8.style.top=event.clientY-300+"px";
    elem8.style.left=event.clientX-200+"px";
}
 
/*
9. doboz:
Submit eseményre módosítsuk a doboz tartalmát azzal az értékkel ami úgy áll elő,
hogy végrehajtjuk a select inputban kiválasztott operációt,
a state-en és number inputba beírt értéken.
 
Az előállt végeredményt tároljuk el új state-ként!
 
Pl:
  Number input mezőbe írt érték: 5
  Select inputban kiválasztott érték: "mult"
  Aktuális state: 9
 
  Operáció: 9 * 5
 
  Dobozba és state-be beírandó érték: 45
*/



form9.onsubmit=function(event){
    event.preventDefault();
    console.log(event.target)

    //kell a művelet
let muvelet = event.target.operator.value
    //dobozbeli érték
let szam1 = Number(elem9.firstElementChild.innerHTML)
    //input érték
let szam2 = Number(event.target.operand.value)


console.log(szam1,muvelet,szam2)

let eredmeny=0

switch(muvelet) {
    case "mult":
      eredmeny=szam1*szam2
      break;
    case "add":
        eredmeny=szam1+szam2
      case "sub":
        eredmeny=szam1-szam2
      case "div":
        if(szam2 ==0) {

            alert("Hiba Hiba Hiba Hiba Hiba Hiba Hiba Hiba Hiba Hiba Hiba Hiba ")
        }
        else{
            eredmeny=szam1/szam2
        }
        
      break;
    default:
      // code block
  }

  console.log(eredmeny)

  elem9.firstElementChild.innerHTML=eredmeny

}



//elágazás kell a műveletek miatt.