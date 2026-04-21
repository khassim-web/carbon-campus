const url = "https://impactco2.fr/api/v1/thematiques/ecv/numerique?detail=0&language=fr";
const url1 = "https://impactco2.fr/api/v1/thematiques/ecv/10?detail=0&language=fr";
const div = document.querySelector("#monid")
let formData={};
let tab={
email:0,
ordinateurportable:0,
ordinateurfixeprofessionnel:0,
smartphone:0,
tabletteclassique:0,
rechercheweb:0,
stockagedonnee:0,
telechargement:0,
streamingvideo:0,
visioconference:0,
ecran:0
};
const xhr = new XMLHttpRequest();
xhr.open("get", url);
xhr.onreadystatechange =function() {
    if (xhr.readyState===4 && xhr.status ===200){
      const data = JSON.parse(xhr.responseText);
      console.log(data);
        for(const line of data.data){
          for(const lines in line){
            for(const elt in tab){
            if (line[lines]==elt ){
              tab[elt]=(line['ecv'])
            }; 
        };
      };
    };
  };
};
xhr.send();
const xhr1 = new XMLHttpRequest();
xhr1.open("get", url1);
xhr1.onreadystatechange =function() {
  if (xhr1.readyState===4 && xhr1.status ===200){
    const data1 = JSON.parse(xhr1.responseText);
      for(const line of data1.data){
        for(const lines in line){
          for(const elt in tab){
          if (line[lines]==elt ){
            tab[elt]=(line['ecv'])
          }  
      };
    };
  }
      console.log(data1);
      console.log(tab)
    }
};
xhr1.send();
console.log(tab);
document.querySelector('#activities-form').addEventListener('submit', function(e) {
      e.preventDefault();
      const deviceSelect = document.querySelector('#device');
      const selectedOption = deviceSelect.options[deviceSelect.selectedIndex];
      const selectedValue = selectedOption.value;
       formData={
      [selectedValue]:1,
      email: parseInt(document.querySelector('#email').value),
      visioconference: parseFloat(document.querySelector('#visioconference').value),
      telechargement: parseFloat(document.querySelector('#telechargement').value),
      rechercheweb: parseInt(document.querySelector('#rechercheweb').value),
      streamingvideo: parseFloat(document.querySelector('#streamingvideo').value),
      stockagedonnee: parseFloat(document.querySelector('#stockagedonnee').value),
      
  };
  tab['smartphone']=tab['smartphone']/156;
  tab['tabletteclassique']=tab['tabletteclassique']/156;
  tab['ordinateurportable']=tab['ordinateurportable']/208;
  tab['ordinateurfixeprofessionnel']=tab['ordinateurfixeprofessionnel']/208 + tab['ecran']/208;
  let somme=0;
  div.innerHTML="<h2>Voici une liste de vos differents emprunt carbonnes</h2>"
  const ul = document.createElement("ul")
  ul.id = "monul";
  let data1=[]
  let labels=[];
  for(const val in tab){
    for (const val1 in formData){
        if(val1==val){
          labels.push(val);
          data1.push(tab[val] * formData[val1]);
          const li=document.createElement("li")
          li.innerHTML=`${val}: ${tab[val]* formData[val1]} kg CO₂e`;
          ul.append(li);
          somme=somme + tab[val] * formData[val1];
          console.log(tab[val] * formData[val1])
         
        }
    }
  }
  const p =document.createElement("p")
  p.innerHTML=`Total : ${somme} kg CO₂e`
  div.appendChild(ul);
  div.appendChild(p);
  //console.log('Données du formulaire:', formData);
  console.log(somme);
  const data = {
    labels: labels,
    datasets: [{
    label: 'Emprunt carbonne',
    backgroundColor: 'rgb(2, 126, 86)',
    borderColor: 'rgb(30, 6, 83)',
    data:data1
    }]
    };
    const config = {
      type: 'bar',
      data: data,
      options: {}
      };
      
      const myChart = new Chart(
        document.querySelector('canvas'),
        config
        );
console.log(labels)
});

