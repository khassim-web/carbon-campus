    // Configuration et constantes
    const CONFIG = {
        emissionFactors: {
        breakfast: { continental: 0.5, cereal: 0.7, english: 2.0, skip: 0 },
        meals: { meat_red: 7.0, meat_white: 3.5, fish: 3.0, vegetarian: 1.5 },
        location: { university: 1.0, homemade: 0.9, restaurant: 1.2, fastfood: 1.5 },
        snacks: { coffee: 0.21, bottled_water: 0.16, snack: 0.5 }
        },
        modifiers: { organic: -0.15, local: -0.2, food_waste: 0.03 },
        average: { student: 28.5 },
        api: { baseUrl: 'https://data.gouv.fr/api/1/datasets/base-carbone-de-lademe/' }
    };
    
    // Service API pour les facteurs d'émission
    class EmissionFactorsService {
        constructor() { this.apiUrl = CONFIG.api.baseUrl; }
        
        async fetchEmissionFactors() {
        try {
            const response = await fetch(this.apiUrl);
            if (!response.ok) throw new Error(`Erreur HTTP: ${response.status}`);
            
            const data = await response.json();
            if (data?.resources) {
            const resourceUrl = this.findRelevantResource(data.resources);
            if (resourceUrl) return await this.processResourceData(resourceUrl);
            }
        } catch (error) {
            console.warn(`Erreur API: ${error.message}`);
        }
        return null;
        }
        
        findRelevantResource(resources) {
        const resource = resources.find(r => 
            (r.format === 'json' || r.format === 'csv') && 
            (r.title.toLowerCase().includes('aliment') || r.description.toLowerCase().includes('aliment')));
        return resource?.url || null;
        }
        
        async processResourceData(url) {
        try {
            const response = await fetch(url);
            if (!response.ok) throw new Error(`Erreur HTTP: ${response.status}`);
            
            const contentType = response.headers.get('content-type');
            if (contentType.includes('application/json')) {
            return this.extractEmissionFactors(await response.json());
            } else if (contentType.includes('text/csv')) {
            return this.parseCSVData(await response.text());
            }
        } catch (error) { console.error(`Erreur ressource: ${error.message}`); }
        return null;
        }
        
        extractEmissionFactors(data) {
        const factors = structuredClone(CONFIG.emissionFactors);
        if (data.food_emissions?.meals) {
            Object.keys(factors.meals).forEach(key => {
            if (data.food_emissions.meals[key]) factors.meals[key] = data.food_emissions.meals[key];
            });
        }
        return factors;
        }
        
        parseCSVData(csvText) {
        const factors = structuredClone(CONFIG.emissionFactors);
        const lines = csvText.split('\n');
        if (lines.length <= 1) return factors;
        
        const headers = lines[0].split(',');
        const typeIndex = headers.findIndex(h => h.toLowerCase().includes('type') || h.toLowerCase().includes('catégorie'));
        const valueIndex = headers.findIndex(h => h.toLowerCase().includes('co2') || h.toLowerCase().includes('emission'));
        
        if (typeIndex !== -1 && valueIndex !== -1) {
            for (let i = 1; i < lines.length; i++) {
            const values = lines[i].split(',');
            if (values.length > Math.max(typeIndex, valueIndex)) {
                const type = values[typeIndex].trim().toLowerCase();
                const value = parseFloat(values[valueIndex]);
                if (!isNaN(value)) this.updateFactorByType(factors, type, value);
            }
            }
        }
        return factors;
        }
        
        updateFactorByType(factors, type, value) {
        if (type.includes('boeuf') || type.includes('agneau')) factors.meals.meat_red = value;
        else if (type.includes('poulet') || type.includes('porc')) factors.meals.meat_white = value;
        else if (type.includes('poisson')) factors.meals.fish = value;
        else if (type.includes('végétarien')) factors.meals.vegetarian = value;
        }
    }
    
    // Modèle de données avec logique métier
    class FoodCarbonModel {
        constructor() {
        this.emissionFactors = structuredClone(CONFIG.emissionFactors);
        this.modifiers = CONFIG.modifiers;
        this.averages = CONFIG.average;
        }
        
        updateEmissionFactors(newFactors) {
        if (newFactors) this.emissionFactors = newFactors;
        }
        
        calculateEmissions(formData) {
        const data = this.validateFormData(formData);
        const results = {
            breakdown: { breakfast: 0, lunch: 0, dinner: 0, snacks: 0 },
            modifiers: { organic: 0, local: 0, waste: 0 }
        };
        
        // Calculs des émissions par catégorie
        results.breakdown.breakfast = this.emissionFactors.breakfast[data.breakfast.type] * data.breakfast.frequency;
        results.breakdown.lunch = this.calculateMealEmissions(data.lunch) * this.emissionFactors.location[data.lunch.location];
        results.breakdown.dinner = this.calculateMealEmissions(data.dinner);
        results.breakdown.snacks = 
            (this.emissionFactors.snacks.coffee * data.snacks.coffee) +
            (this.emissionFactors.snacks.bottled_water * data.snacks.bottled_water) +
            (this.emissionFactors.snacks.snack * data.snacks.snack_count);
        
        const subtotal = Object.values(results.breakdown).reduce((sum, val) => sum + val, 0);
        
        // Application des modificateurs
        results.modifiers.organic = subtotal * this.modifiers.organic * data.factors.organic_percentage;
        results.modifiers.local = subtotal * this.modifiers.local * data.factors.local_percentage;
        results.modifiers.waste = subtotal * this.modifiers.food_waste * (data.factors.food_waste_percentage * 100);
        
        const modifiersSum = Object.values(results.modifiers).reduce((sum, val) => sum + val, 0);
        results.total = parseFloat((subtotal + modifiersSum).toFixed(2));
        results.daily = parseFloat((results.total / 7).toFixed(2));
        
        return results;
        }
        
        validateFormData(formData) {
        const data = structuredClone(formData);
        
        // Validations basiques
        if (!this.emissionFactors.breakfast[data.breakfast.type]) data.breakfast.type = 'continental';
        if (!this.emissionFactors.location[data.lunch.location]) data.lunch.location = 'homemade';
        
        // Normalisation des valeurs numériques
        data.breakfast.frequency = this.clamp(data.breakfast.frequency, 0, 7);
        Object.keys(data.factors).forEach(key => {
            data.factors[key] = this.clamp(data.factors[key], 0, 1);
        });
        
        return data;
        }
        
        clamp(value, min, max) {
        return Math.min(Math.max(value, min), max);
        }
        
        calculateMealEmissions(mealData) {
        return Object.entries(mealData)
            .filter(([key]) => key !== 'location')
            .reduce((sum, [type, count]) => {
            count = this.clamp(parseInt(count) || 0, 0, 7);
            return sum + (this.emissionFactors.meals[type] * count);
            }, 0);
        }
        
        compareWithAverage(total) {
        const avgFootprint = this.averages.student;
        if (total < avgFootprint) {
            return {
            message: `${(100 - (total / avgFootprint * 100)).toFixed(0)}% plus faible`,
            positive: true
            };
        } else {
            return {
            message: `${((total / avgFootprint * 100) - 100).toFixed(0)}% plus élevée`,
            positive: false
            };
        }
        }
    }
    
    // Vue pour la gestion de l'interface
    class FoodCarbonView {
        constructor() {
        this.form = document.getElementById('food-carbon-form');
        this.resultsSection = document.getElementById('results');
        this.sliders = [
            { slider: document.getElementById('local-food-percentage'), output: document.getElementById('local-food-value') },
            { slider: document.getElementById('organic-percentage'), output: document.getElementById('organic-value') },
            { slider: document.getElementById('food-waste-percentage'), output: document.getElementById('food-waste-value') }
        ];
        this.chart = null;
        }
        
        setupSliders() {
        this.sliders.forEach(({slider, output}) => 
            slider.addEventListener('input', () => output.textContent = `${slider.value}%`));
        }
        
        setupMealGroupValidation(validateCallback) {
        const mealGroups = {
            lunch: ['lunch-meat-red', 'lunch-meat-white', 'lunch-fish', 'lunch-vegetarian'],
            dinner: ['dinner-meat-red', 'dinner-meat-white', 'dinner-fish', 'dinner-vegetarian']
        };
        
        Object.values(mealGroups).forEach(ids => {
            const inputs = ids.map(id => document.getElementById(id));
            inputs.forEach(input => input.addEventListener('change', () => validateCallback(inputs)));
        });
        }
        
        getFormData() {
        return {
            breakfast: {
            type: document.getElementById('breakfast-type').value,
            frequency: parseInt(document.getElementById('breakfast-frequency').value)
            },
            lunch: {
            meat_red: parseInt(document.getElementById('lunch-meat-red').value) || 0,
            meat_white: parseInt(document.getElementById('lunch-meat-white').value) || 0,
            fish: parseInt(document.getElementById('lunch-fish').value) || 0,
            vegetarian: parseInt(document.getElementById('lunch-vegetarian').value) || 0,
            location: document.getElementById('lunch-location').value
            },
            dinner: {
            meat_red: parseInt(document.getElementById('dinner-meat-red').value) || 0,
            meat_white: parseInt(document.getElementById('dinner-meat-white').value) || 0,
            fish: parseInt(document.getElementById('dinner-fish').value) || 0,
            vegetarian: parseInt(document.getElementById('dinner-vegetarian').value) || 0
            },
            snacks: {
            coffee: parseInt(document.getElementById('coffee-count').value) * 7 || 0,
            bottled_water: parseInt(document.getElementById('bottled-water').value) || 0,
            snack_count: parseInt(document.getElementById('snack-count').value) || 0
            },
            factors: {
            local_percentage: parseInt(document.getElementById('local-food-percentage').value) / 100,
            organic_percentage: parseInt(document.getElementById('organic-percentage').value) / 100,
            food_waste_percentage: parseInt(document.getElementById('food-waste-percentage').value) / 100
            }
        };
        }
        
        displayResults(results, comparison) {
        this.resultsSection.classList.remove('hidden');
        document.getElementById('weekly-carbon').textContent = results.total;
        document.getElementById('daily-carbon').textContent = results.daily;
        
        const comparisonElement = document.getElementById('comparison-result');
        comparisonElement.textContent = comparison.message;
        comparisonElement.className = comparison.positive ? 'positive' : 'negative';
        
        this.createChart(results);
        }
        
        createChart(results) {
        const ctx = document.getElementById('carbon-chart').getContext('2d');
        if (this.chart) this.chart.destroy();
        
        this.chart = new Chart(ctx, {
            type: 'pie',
            data: {
            labels: ['Petit-déjeuner', 'Déjeuner', 'Dîner', 'Collations'],
            datasets: [{
                data: [
                results.breakdown.breakfast,
                results.breakdown.lunch,
                results.breakdown.dinner,
                results.breakdown.snacks
                ],
                backgroundColor: [
                'rgba(255, 99, 132, 0.7)',
                'rgba(54, 162, 235, 0.7)',
                'rgba(255, 206, 86, 0.7)',
                'rgba(75, 192, 192, 0.7)'
                ]
            }]
            },
            options: {
            responsive: true,
            plugins: {
                legend: { position: 'bottom' },
                tooltip: {
                callbacks: {
                    label: (context) => {
                    const value = context.raw;
                    const percentage = ((value / results.total) * 100).toFixed(1);
                    return `${context.label}: ${value} kg CO₂e (${percentage}%)`;
                    }
                }
                }
            }
            }
        });
        }
    }
    
    // Service de stockage
    class StorageService {
        saveResults(results) {
        try {
            localStorage.setItem('foodCarbonFootprint', JSON.stringify(results));
            document.dispatchEvent(new CustomEvent('footprintUpdated', {
            detail: { category: 'food', data: results }
            }));
        } catch (error) {
            console.error('Erreur de sauvegarde:', error);
        }
        }
        
        getResults() {
        try {
            const data = localStorage.getItem('foodCarbonFootprint');
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error('Erreur de récupération:', error);
            return null;
        }
        }
    }
    
    // Contrôleur principal
    class FoodCarbonController {
        constructor() {
        this.model = new FoodCarbonModel();
        this.view = new FoodCarbonView();
        this.apiService = new EmissionFactorsService();
        this.storageService = new StorageService();
        
        this.init();
        }
        
        async init() {
        try {
            // Chargement des facteurs d'émission 
            const factors = await this.apiService.fetchEmissionFactors();
            if (factors) this.model.updateEmissionFactors(factors);
            
            // Configuration de l'interface
            this.view.setupSliders();
            this.view.setupMealGroupValidation(this.validateMealGroup.bind(this));
            this.view.form.addEventListener('submit', this.handleFormSubmit.bind(this));
        } catch (error) {
            console.error("Erreur d'initialisation:", error);
        }
        }
        
        handleFormSubmit(event) {
        event.preventDefault();
        try {
            const formData = this.view.getFormData();
            const results = this.model.calculateEmissions(formData);
            const comparison = this.model.compareWithAverage(results.total);
            
            this.view.displayResults(results, comparison);
            this.storageService.saveResults(results);
        } catch (error) {
            console.error("Erreur de calcul:", error);
            alert("Une erreur est survenue lors du calcul. Veuillez réessayer.");
        }
        }
        
        validateMealGroup(inputs) {
        const total = inputs.reduce((sum, input) => sum + (parseInt(input.value) || 0), 0);
        if (total > 7) {
            alert("Le nombre total de repas ne peut pas dépasser 7 par semaine.");
            return false;
        }
        return true;
        }
    }
    
    // Initialisation de l'application
    document.addEventListener('DOMContentLoaded', () => new FoodCarbonController());