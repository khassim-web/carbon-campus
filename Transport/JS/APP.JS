function calculerEmpreinteCarbone(distance, transport, nbTrips) {
    let emissions = 0;
    let details = {};
    const facteursEmissions = {
        car: { total: 0.218, fabrication: 0.0256, usage: 0.192 },
        bus: { total: 0.06, fabrication: 0.0072, usage: 0.0528 },
        bike: { total: 0, fabrication: 0, usage: 0 },
        train: { total: 0.05, fabrication: 0.008, usage: 0.042 },
        metro: { total: 0.05, fabrication: 0.008, usage: 0.042 },
        tram: { total: 0.06, fabrication: 0.010, usage: 0.050 },
        scooter: { total: 0.02, fabrication: 0.004, usage: 0.016 },
        walk: { total: 0, fabrication: 0, usage: 0 },
        carpool: { total: 0.10, fabrication: 0.02, usage: 0.08 }
    };

    if (facteursEmissions[transport]) {
        emissions = distance * facteursEmissions[transport].total * nbTrips;
        details = {
            fabrication: facteursEmissions[transport].fabrication * distance * nbTrips,
            usage: facteursEmissions[transport].usage * distance * nbTrips,
            total: emissions,
        };
    }

    return details;
}

document.getElementById('trajets-form').addEventListener('submit', function (event) {
    event.preventDefault();

    const distance = parseFloat(document.getElementById('distance').value);
    const transport = document.getElementById('transport').value;
    const nbTrips = parseInt(document.getElementById('nb-trips').value);

    if (isNaN(distance) || distance <= 0 || isNaN(nbTrips) || nbTrips <= 0) {
        alert("Veuillez entrer des valeurs valides.");
        return;
    }

    const empreinteTrajet = calculerEmpreinteCarbone(distance, transport, nbTrips);

    // Mise à jour du DOM
    document.getElementById('transport-name').innerText = transport;
    document.getElementById('total-emission').innerText = empreinteTrajet.total.toFixed(2);
    document.getElementById('fabrication').innerText = empreinteTrajet.fabrication.toFixed(2);
    document.getElementById('usage').innerText = empreinteTrajet.usage.toFixed(2);
    document.getElementById('total').innerText = empreinteTrajet.total.toFixed(2);
    document.getElementById('resultat').style.display = 'block';

    const fabricationPercent = (empreinteTrajet.fabrication / empreinteTrajet.total) * 100;
    const usagePercent = (empreinteTrajet.usage / empreinteTrajet.total) * 100;
    document.getElementById('progress-bar').value = fabricationPercent;
    document.getElementById('fabrication-percent').innerText = fabricationPercent.toFixed(2);
    document.getElementById('usage-percent').innerText = usagePercent.toFixed(2);

    // Dessiner le graphique
    const ctx = document.getElementById('camembert-transport').getContext('2d');
    if (window.camembertChart) window.camembertChart.destroy(); // Supprimer l'ancien
    window.camembertChart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: ['Fabrication', 'Usage'],
            datasets: [{
                data: [empreinteTrajet.fabrication, empreinteTrajet.usage],
                backgroundColor: ['#90e0ef', '#0077b6'],
                hoverOffset: 10
            }]
        },
        options: {
            responsive: true,
            aspectRatio: 1,
            plugins: {
                legend: {
                    position: 'bottom'
                },
                tooltip: {
                    callbacks: {
                        label: function (context) {
                            return `${context.label} : ${context.parsed.toFixed(2)} g CO₂e`;
                        }
                    }
                }
            }
        }
    });
});
