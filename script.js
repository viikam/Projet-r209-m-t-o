const API_GEO_URL = 'https://geo.api.gouv.fr/communes'; 
const API_METEO_URL = 'https://api.meteo-concept.com/api/forecast/daily/0'; 
const METEO_CONCEPT_TOKEN = '8634f289430920457ecb4dadbe821b9db0d9fd19c75e4b5e82e95611a2a6dfdc'; 

const postalCodeInput = document.getElementById('postal-code');
const communeSelect = document.getElementById('commune-select');
const weatherForm = document.getElementById('weather-form');
const resultsContainer = document.getElementById('results-container');

function getMeteoDetails(weatherCode) {

    if (weatherCode === 0) {
        return { src: 'img/soleil.png', desc: 'Ensoleillé' };
    } else if (weatherCode >= 1 && weatherCode <= 5) {
        return { src: 'img/nuages.png', desc: 'Nuageux' };
    } else if ((weatherCode >= 10 && weatherCode <= 16) || (weatherCode >= 40 && weatherCode <= 48)) {
        return { src: 'img/pluie.png', desc: 'Pluvieux' };
    } else if (weatherCode >= 20 && weatherCode <= 22) {
        return { src: 'img/neige.png', desc: 'Neigeux' };
    } else if (weatherCode >= 100 && weatherCode <= 142) {
        return { src: 'img/orage.png', desc: 'Orageux' };
    } else {

        return { src: 'img/defaut.png', desc: 'Météo variable' };
    }
}

postalCodeInput.addEventListener('input', async (event) => {
    const codePostal = event.target.value.trim();
    
    if (codePostal.length === 5) {
        try {
            const response = await fetch(`${API_GEO_URL}?codePostal=${codePostal}&fields=nom,code&format=json`);
            
            if (!response.ok) throw new Error("Erreur réseau avec l'API Geo");
            
            const communes = await response.json();
            communeSelect.innerHTML = '<option value="">-- Choisissez une commune --</option>';

            if (communes.length > 0) {
                communes.forEach(commune => {
                    const option = document.createElement('option');
                    option.value = commune.code; 
                    option.textContent = commune.nom;
                    communeSelect.appendChild(option);
                });
                
                communeSelect.disabled = false; 
            } else {
                communeSelect.innerHTML = '<option value="">Aucune commune trouvée</option>';
                communeSelect.disabled = true;
            }
        } catch (error) {
            console.error("Erreur lors de la récupération des communes:", error);
            communeSelect.innerHTML = '<option value="">Erreur de chargement</option>';
        }
    } else {
        communeSelect.innerHTML = '<option value="">-- Saisissez d\'abord un code postal --</option>';
        communeSelect.disabled = true;
    }
});

weatherForm.addEventListener('submit', async (event) => {
    event.preventDefault(); 

    const inseeCode = communeSelect.value;
    const communeName = communeSelect.options[communeSelect.selectedIndex].text;

    if (!inseeCode) return; 

    try {
        resultsContainer.innerHTML = `
            <div class="text-center text-primary mt-4">
                <div class="spinner-border" role="status"></div>
                <p class="mt-2">Chargement des prévisions...</p>
            </div>`;

        const response = await fetch(`${API_METEO_URL}?insee=${inseeCode}&token=${METEO_CONCEPT_TOKEN}`);
        
        if (!response.ok) {
            throw new Error(`Erreur HTTP: ${response.status} (Vérifiez votre Token)`);
        }

        const data = await response.json();
        const forecast = data.forecast; 
        
        const meteoDetails = getMeteoDetails(forecast.weather);

        const htmlResult = `
            <div class="card shadow-sm border-0 text-center">
                <div class="card-body p-4">
                    <h3 class="h4 text-primary mb-3">${communeName}</h3>
                    
                    <!-- Image dynamique -->
                    <img src="${meteoDetails.src}" alt="${meteoDetails.desc}" class="img-fluid mb-2" style="max-height: 100px;">
                    <p class="text-muted text-uppercase fw-bold fs-6 mb-3">${meteoDetails.desc}</p>
                    
                    <div class="row text-start mt-4">
                        <div class="col-6 mb-2">
                            <span class="text-secondary">Temp. Min :</span> 
                            <strong class="text-primary fs-5">${forecast.tmin}°C</strong>
                        </div>
                        <div class="col-6 mb-2">
                            <span class="text-secondary">Temp. Max :</span> 
                            <strong class="text-danger fs-5">${forecast.tmax}°C</strong>
                        </div>
                        <div class="col-6 mb-2">
                            <span class="text-secondary">Pluie :</span> 
                            <strong>${forecast.probarain}%</strong>
                        </div>
                        <div class="col-6 mb-2">
                            <span class="text-secondary">Soleil :</span> 
                            <strong>${forecast.sun_hours}h</strong>
                        </div>
                    </div>
                </div>
            </div>
        `;

        resultsContainer.innerHTML = htmlResult;

    } catch (error) {
        console.error("Erreur lors de la récupération de la météo:", error);
        resultsContainer.innerHTML = `
            <div class="alert alert-danger text-center shadow-sm" role="alert">
                <strong>Erreur :</strong> Impossible de charger la météo. Vérifiez votre connexion ou votre token API.
            </div>
        `;
    }
});