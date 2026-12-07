const gomb = document.getElementById("gomb");
const gomb2 = document.getElementById("gomb2")
let kapcsolo = false
let kapcsolo2 = false





gomb.onclick=function(){
    console.log("Megnyomtal")

    
    
    if (kapcsolo==false){
        kapcsolo = true
        gomb.style.backgroundColor = 'red'
        console.log("kapcsolo.true")
    }
    else{
        kapcsolo = false
        gomb.style.backgroundColor = '#4285f4'
        console.log("kapcsolo.false")
    }
    
}

gomb2.onclick=function(){
    console.log("megnyomtal")
    gomb2.style.opacity(0) + '%'

}
