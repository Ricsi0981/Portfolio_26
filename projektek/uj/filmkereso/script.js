console.log("elindult a program");
 
let urlap=document.getElementById("search");
let cucc=document.getElementById("movies");
let template
 
console.log(urlap,cucc);
let url=`https://omdbapi.com/?s={keresőszó}&y={évszám}&apiKey=9606ae0f`;
 
urlap.onsubmit=function(event){
    event.preventDefault();
    console.log(event.target.elements.search.value);
    console.log(Number(event.target.elements.year.value)+1);
   
    let url=`https://omdbapi.com/?s=${event.target.elements.search.value}&y=${event.target.elements.year.value}&apiKey=9606ae0f`;
    console.log("url:",url);
 
 
    fetch(url)
  .then(response => response.json())
  .then(json => mentes(json.Search));
 
  

  
}


function mentes(filmek){
    template=``
    for (film of filmek){
        
        template+=`<li>
        <div class="poster-wrap">
        <a href="">
        <img src="${film.Poster}" class="movie-poster" />
        </a>
        </div>
        <p data-imdbid="{Egyedi azonosító (imdbID)}" class="single-movie-btn">
        <span class="movie-title">
                          ${film.Title}
        </span>
        </p>
        <span class="movie-year">
                        ${film.Year}
        </span>
        </li>
        `
        

    }

    cucc.innerHTML=template;

    



}