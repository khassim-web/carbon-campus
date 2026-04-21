const url  = "https://impactco2.fr/api/v1/thematiques/ecv/numerique?detail=0&language=fr";
const url1 = "https://impactco2.fr/api/v1/thematiques/ecv/10?detail=0&language=fr";

const div = document.querySelector("#monid");

let tab = {
    email: 0,
    ordinateurportable: 0,
    ordinateurfixeprofessionnel: 0,
    smartphone: 0,
    tabletteclassique: 0,
    rechercheweb: 0,
    stockagedonnee: 0,
    telechargement: 0,
    streamingvideo: 0,
    visioconference: 0,
    ecran: 0
};

let myChartInstance = null;

function loadFactors(apiUrl) {
    const xhr = new XMLHttpRequest();
    xhr.open("GET", apiUrl);
    xhr.onreadystatechange = function () {
        if (xhr.readyState === 4 && xhr.status === 200) {
            const data = JSON.parse(xhr.responseText);
            for (const line of data.data) {
                for (const key in line) {
                    for (const elt in tab) {
                        if (line[key] === elt) tab[elt] = line['ecv'];
                    }
                }
            }
        }
    };
    xhr.send();
}

loadFactors(url);
loadFactors(url1);

document.querySelector('#activities-form').addEventListener('submit', function (e) {
    e.preventDefault();

    const deviceSelect = document.querySelector('#device');
    const selectedValue = deviceSelect.options[deviceSelect.selectedIndex].value;

    if (!selectedValue) {
        alert("Veuillez choisir un équipement principal.");
        return;
    }

    const formData = {
        [selectedValue]: 1,
        email:           parseInt(document.querySelector('#email').value)             || 0,
        visioconference: parseFloat(document.querySelector('#visioconference').value) || 0,
        telechargement:  parseFloat(document.querySelector('#telechargement').value)  || 0,
        rechercheweb:    parseInt(document.querySelector('#rechercheweb').value)       || 0,
        streamingvideo:  parseFloat(document.querySelector('#streamingvideo').value)  || 0,
        stockagedonnee:  parseFloat(document.querySelector('#stockagedonnee').value)  || 0,
    };

    /* Normalisation durée de vie — copie locale pour ne pas muter tab */
    const tabLocal = Object.assign({}, tab);
    tabLocal['smartphone']                  = tabLocal['smartphone']                  / 156;
    tabLocal['tabletteclassique']           = tabLocal['tabletteclassique']           / 156;
    tabLocal['ordinateurportable']          = tabLocal['ordinateurportable']          / 208;
    tabLocal['ordinateurfixeprofessionnel'] = tabLocal['ordinateurfixeprofessionnel'] / 208
                                           + tabLocal['ecran']                        / 208;

    let somme = 0;
    div.innerHTML = "<h2>Répartition de votre empreinte numérique</h2>";
    const ul = document.createElement("ul");
    const chartData   = [];
    const chartLabels = [];

    for (const val in tabLocal) {
        if (!(val in formData)) continue;
        const emission = tabLocal[val] * formData[val];
        chartLabels.push(val);
        chartData.push(parseFloat(emission.toFixed(4)));
        const li = document.createElement("li");
        li.innerHTML = `<strong>${val}</strong> : ${emission.toFixed(4)} kg CO₂e`;
        ul.appendChild(li);
        somme += emission;
    }

    const p = document.createElement("p");
    p.innerHTML = `Total : <strong>${somme.toFixed(4)} kg CO₂e</strong>`;
    div.appendChild(ul);
    div.appendChild(p);

    document.getElementById("results-section").classList.remove("hidden");

    if (myChartInstance) myChartInstance.destroy();

    myChartInstance = new Chart(document.querySelector('#mycharset'), {
        type: 'bar',
        data: {
            labels: chartLabels,
            datasets: [{
                label: 'Empreinte carbone (kg CO₂e)',
                data: chartData,
                backgroundColor: 'rgba(4, 158, 117, 0.7)',
                borderColor: 'rgba(4, 158, 117, 1)',
                borderWidth: 1,
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: ctx => `${ctx.parsed.y.toFixed(4)} kg CO₂e`
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    title: { display: true, text: "kg CO₂e" }
                }
            }
        }
    });
});
