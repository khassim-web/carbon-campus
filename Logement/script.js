document.getElementById("bouton").addEventListener("click", calculer);

let chartInstance = null;

function calculer() {
    const options    = document.getElementById("mon_select").options;
    const selections = [];

    for (let i = 0; i < options.length; i++) {
        if (options[i].selected) selections.push(options[i].value);
    }

    if (selections.length === 0) {
        showResult("Veuillez sélectionner au moins un appareil.", [], []);
        return;
    }

    const xhr = new XMLHttpRequest();
    xhr.open("GET", "https://impactco2.fr/api/v1/thematiques/ecv/6?detail=0&language=fr");

    xhr.onreadystatechange = function () {
        if (xhr.readyState !== 4 || xhr.status !== 200) return;

        const data   = JSON.parse(xhr.responseText);
        let   total  = 0;
        const labels = [];
        const values = [];

        for (const produit of data.data) {
            if (selections.includes(produit.name)) {
                total += produit.ecv;
                labels.push(produit.name);
                values.push(parseFloat(produit.ecv.toFixed(2)));
            }
        }

        showResult(
            `Empreinte carbone totale : <strong>${total.toFixed(2)} kg CO₂e</strong>`,
            labels,
            values
        );

        try {
            localStorage.setItem("logementCarbonFootprint", JSON.stringify({ total, labels, values }));
        } catch (e) {
            console.error(e);
        }
    };

    xhr.send();
}

function showResult(message, labels, values) {
    const resultCard = document.getElementById("result-card");
    resultCard.style.display = "block";
    document.getElementById("mon_p").innerHTML = message;

    if (labels.length === 0) {
        if (chartInstance) { chartInstance.destroy(); chartInstance = null; }
        document.getElementById("logement-chart").style.display = "none";
        return;
    }

    const canvas = document.getElementById("logement-chart");
    canvas.style.display = "block";

    if (chartInstance) chartInstance.destroy();

    chartInstance = new Chart(canvas, {
        type: "bar",
        data: {
            labels,
            datasets: [{
                label: "Empreinte carbone (kg CO₂e)",
                data: values,
                backgroundColor: "rgba(46, 139, 87, 0.72)",
                borderColor:     "rgba(46, 139, 87, 1)",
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
                        label: ctx => `${ctx.parsed.y.toFixed(2)} kg CO₂e`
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
}
