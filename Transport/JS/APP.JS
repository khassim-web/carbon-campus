const emissionsFactors = {
    car:     { total: 0.218, fabrication: 0.0256, usage: 0.192  },
    bus:     { total: 0.06,  fabrication: 0.0072, usage: 0.0528 },
    bike:    { total: 0,     fabrication: 0,       usage: 0      },
    train:   { total: 0.05,  fabrication: 0.008,   usage: 0.042  },
    metro:   { total: 0.05,  fabrication: 0.008,   usage: 0.042  },
    tram:    { total: 0.06,  fabrication: 0.010,   usage: 0.050  },
    scooter: { total: 0.02,  fabrication: 0.004,   usage: 0.016  },
    walk:    { total: 0,     fabrication: 0,       usage: 0      },
    carpool: { total: 0.10,  fabrication: 0.02,    usage: 0.08   }
};

function calculerEmpreinteCarbone(distance, transport, nbTrips) {
    const facteur = emissionsFactors[transport];
    if (!facteur) return {};
    return {
        fabrication: facteur.fabrication * distance * nbTrips,
        usage:       facteur.usage       * distance * nbTrips,
        total:       facteur.total       * distance * nbTrips,
    };
}

let camembertChart = null;

document.getElementById('trajets-form').addEventListener('submit', function (event) {
    event.preventDefault();

    const distance = parseFloat(document.getElementById('distance').value);
    const transport = document.getElementById('transport').value;
    const nbTrips   = parseInt(document.getElementById('nb-trips').value);

    if (isNaN(distance) || distance <= 0 || isNaN(nbTrips) || nbTrips <= 0) {
        alert("Veuillez entrer des valeurs valides.");
        return;
    }

    const result = calculerEmpreinteCarbone(distance, transport, nbTrips);

    const transportLabel = document.getElementById('transport').options[
        document.getElementById('transport').selectedIndex
    ].text;

    document.getElementById('transport-name').innerText  = transportLabel;
    document.getElementById('total-emission').innerText  = result.total.toFixed(2);
    document.getElementById('fabrication').innerText     = result.fabrication.toFixed(2);
    document.getElementById('usage').innerText           = result.usage.toFixed(2);
    document.getElementById('total').innerText           = result.total.toFixed(2);
    document.getElementById('resultat').style.display    = 'block';

    const fabPercent   = result.total > 0 ? (result.fabrication / result.total) * 100 : 0;
    const usagePercent = result.total > 0 ? (result.usage       / result.total) * 100 : 0;
    document.getElementById('progress-bar').value              = fabPercent;
    document.getElementById('fabrication-percent').innerText   = fabPercent.toFixed(1);
    document.getElementById('usage-percent').innerText         = usagePercent.toFixed(1);

    const ctx = document.getElementById('camembert-transport').getContext('2d');
    if (camembertChart) camembertChart.destroy();
    camembertChart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: ['Fabrication', 'Usage'],
            datasets: [{
                data: [result.fabrication, result.usage],
                backgroundColor: ['#90e0ef', '#0077b6'],
                hoverOffset: 10
            }]
        },
        options: {
            responsive: true,
            aspectRatio: 1,
            plugins: {
                legend: { position: 'bottom' },
                tooltip: {
                    callbacks: {
                        label: ctx => `${ctx.label} : ${ctx.parsed.toFixed(2)} g CO₂e`
                    }
                }
            }
        }
    });
});
