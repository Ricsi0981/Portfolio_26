const gomb=document.getElementById("gomb");
const cucc=document.getElementById("cucc");
 
let template=``;
let url='https://jsonplaceholder.typicode.com/todos';
 
gomb.onclick=function(){
 
    console.log("letöltés elkezdődött");
 
    fetch(url)
  .then(response => response.json())
  .then(json => mentes(json));
 
  console.log("letöltés befejeződött");
}
 
function mentes(users){
  console.log("mentés elkezdődött");
  console.log(users);
  let index= Math.floor(Math.random()*users.length)
  if (users[index].completed==true)
  {
    //zöld legyen

    //magyarul

    let szoveg="kész"

  }
  else{


    let szoveg ="még van mit tenned"
    let id ="nemkesz";
  }

  template=`    
  <h2 id="nev">id: ${users[index].userId}</h2>
  teendő: <h3 id="telo">: ${users[index].title}</h3>
  <h3> kesz van e: ${szoveg}</h3>
  `;
  cucc.innerHTML=template;


}