# Calculateur d'Empreinte Carbone Étudiant

Projet développé dans le cadre du cours **Développement Durable** du Département Mathématiques et Informatique de l'Université Toulouse Jean Jaurès (UT2J).

L'application permet à un étudiant d'estimer son empreinte carbone hebdomadaire à travers quatre domaines : alimentation, numérique, transports et logement.

---

## Équipe

| Développeur | Module |
|---|---|
| Fatimatou Barry | Alimentation |
| Abdallah Aboulkhassim | Numérique |
| Merveille Kady Maitovo | Transport |
| Moussa Sané | Logement |

---

## Fonctionnalités

### Alimentation
- Saisie des habitudes alimentaires sur une semaine (petit-déjeuner, déjeuner, dîner, collations)
- Prise en compte du type de repas (viande rouge, blanche, poisson, végétarien)
- Modificateurs bio, local et gaspillage alimentaire
- Graphique camembert de répartition (Chart.js)
- Comparaison avec la moyenne étudiante
- Sauvegarde des résultats en localStorage

### Numérique
- Saisie de l'équipement principal (ordinateur, tablette, smartphone)
- Activités hebdomadaires : e-mails, visioconférence, streaming, téléchargements, stockage cloud, recherches web
- Facteurs d'émission récupérés en temps réel via l'API [impactco2.fr](https://impactco2.fr)
- Graphique en barres des émissions par activité

### Transport
- Mode de transport parmi 9 options (voiture, bus, vélo, train, métro, tram, trottinette, marche, covoiturage)
- Calcul sur la base de la distance et du nombre de trajets hebdomadaires
- Détail fabrication / usage avec metric-cards et graphique camembert
- Barre de progression fabrication/usage

### Logement
- Sélection multiple d'appareils électroménagers (bouilloire, four, lave-linge, réfrigérateur…)
- Facteurs d'émission issus de l'API [impactco2.fr](https://impactco2.fr)
- Graphique en barres par appareil
- Sauvegarde des résultats en localStorage

---

## Technologies

- HTML5 / CSS3 (variables CSS, flexbox, grid, glassmorphism)
- JavaScript vanilla (ES6+)
- [Chart.js](https://www.chartjs.org/) — visualisation des données
- [impactco2.fr API](https://impactco2.fr/doc/api) — facteurs d'émission numérique et électroménager
- Google Fonts — police Poppins

---

## Lancer l'application

Aucune dépendance à installer. Un simple serveur HTTP suffit.

```bash
# Python (recommandé)
python3 -m http.server 8080
```

Puis ouvrir [http://localhost:8080](http://localhost:8080) dans un navigateur.

> Ne pas ouvrir les fichiers directement depuis le système de fichiers (`file://`) : les appels aux APIs externes seront bloqués par le navigateur (CORS).

---

## Structure du projet

```
├── index.html              ← Page d'accueil
├── css/
│   └── style.css           ← Style de la page d'accueil
├── Alimentation/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── Numerique/
│   ├── index.html
│   ├── Style/style.css
│   └── javaScript/Script1.js
├── Transport/
│   ├── INDEX.HTML
│   ├── CSS/STYLE.CSS
│   └── JS/APP.JS
└── Logement/
    ├── index.html
    ├── style.css
    └── script.js
```

---

## Dépôt GitLab

[mi-git.univ-tlse2.fr/abdallah.aboulkhassim/barry_abdallah_sane_maitovo](https://mi-git.univ-tlse2.fr/abdallah.aboulkhassim/barry_abdallah_sane_maitovo)
