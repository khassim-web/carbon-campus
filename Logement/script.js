
document.getElementById("bouton").addEventListener("click",calculer) // Ajout d'un évenement cliq
function calculer (){
   const mes_options=document.getElementById("mon_select").options;
   const mes_choix=[]
   // Ajouter l'ensemble des option celles qui sont choisies et les ajouter dans un tableau 
   for(let i=0;i<mes_options.length;i++){
      if(mes_options[i].selected){
         mes_choix.push(mes_options[i].value);
         //console.log(mes_options[i].value);

     }

   }
 // requet  XMLHttpRequest pour calculer l'emprunte carbonne
     if (mes_choix.length==0){
      document.getElementById("mon_p").textContent="Erreur ! Sélectionner une produit au main";
     }
     else{
         const xhr=new XMLHttpRequest();
         xhr.open("get",'https://impactco2.fr/api/v1/thematiques/ecv/6?detail=0&language=fr');
         
         xhr.onreadystatechange=function(){
            if(xhr.readyState===4 && xhr.status==200){
               console.log(xhr.responseText);
              const data=JSON.parse(xhr.responseText);
              let som=0;
              for(let produit of data.data){
               if (mes_choix.includes(produit.name)){ // Récuperer la quantité de carbonne des élement selectionner
                  console.log(produit.name)
                  som=som+produit.ecv;
               }
              }
              //console.log(som);
              document.getElementById("mon_p").innerHTML=`Vous consommez environ  : ${som.toFixed(2)} de kg CO₂ en moyenne`; 
            
            }
         }
        

         xhr.send();

      }


}

   
    






