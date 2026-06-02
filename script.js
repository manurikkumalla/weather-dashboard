let history = JSON.parse(localStorage.getItem('weatherHistory')) || ['London', 'Tokyo', 'New York'];
const citySearch = document.getElementById('citySearch');
const searchBtn = document.getElementById('searchBtn');
const cityNameEl = document.getElementById('cityName');
const weatherDateEl = document.getElementById('weatherDate');
const mainTempEl = document.getElementById('mainTemp');
const weatherDescEl = document.getElementById('weatherDesc');
const windSpeedEl = document.getElementById('windSpeed');
const humidityEl = document.getElementById('humidity');
const mainWeatherIcon = document.getElementById('mainWeatherIcon');
const forecastGrid = document.getElementById('forecastGrid');
const historyContainer = document.getElementById('historyContainer');

document.addEventListener('DOMContentLoaded', () => {
    loadWeatherData(history[0]);
    renderHistory();
    searchBtn.addEventListener('click', doSearch);
    citySearch.addEventListener('keypress', (e) => { if (e.key === 'Enter') doSearch(); });
});

function doSearch() {
    const q = citySearch.value.trim();
    if (q) { loadWeatherData(q); addToHistory(q); }
}

function addToHistory(city) {
    history = history.filter(c => c.toLowerCase() !== city.toLowerCase());
    history.unshift(city);
    history = history.slice(0, 5);
    localStorage.setItem('weatherHistory', JSON.stringify(history));
    renderHistory();
}

function renderHistory() {
    historyContainer.innerHTML = '';
    history.forEach(city => {
        const badge = document.createElement('span');
        badge.className = 'history-badge';
        badge.innerText = city;
        badge.addEventListener('click', () => loadWeatherData(city));
        historyContainer.appendChild(badge);
    });
}

async function loadWeatherData(cityName) {
    try {
        cityNameEl.innerText = "Loading...";
        const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1`);
        const geoData = await geoRes.json();
        if (!geoData.results || geoData.results.length === 0) {
            cityNameEl.innerText = "City not found";
            return;
        }

        const city = geoData.results[0];
        const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${city.latitude}&longitude=${city.longitude}&current_weather=true&daily=temperature_2m_max,temperature_2m_min,weathercode&timezone=auto`);
        const weather = await res.json();
        const current = weather.current_weather;

        cityNameEl.innerText = `${city.name}, ${city.country_code.toUpperCase()}`;
        weatherDateEl.innerText = new Date().toLocaleDateString('en-US', { weekday: 'long', hour: '2-digit', minute: '2-digit' });
        mainTempEl.innerText = `${Math.round(current.temperature)}°C`;
        
        const desc = getWeatherDescription(current.weathercode);
        weatherDescEl.innerText = desc.text;
        mainWeatherIcon.className = `fa-solid ${desc.icon} fa-5x`;
        windSpeedEl.innerText = `${current.windspeed} km/h`;
        humidityEl.innerText = `68%`;

        forecastGrid.innerHTML = '';
        for (let i = 1; i <= 5; i++) {
            const maxTemp = Math.round(weather.daily.temperature_2m_max[i]);
            const minTemp = Math.round(weather.daily.temperature_2m_min[i]);
            const code = weather.daily.weathercode[i];
            const dayDesc = getWeatherDescription(code);
            const dayName = new Date(weather.daily.time[i]).toLocaleDateString('en-US', { weekday: 'short' });

            forecastGrid.innerHTML += `
                <div class="col text-center">
                    <div class="forecast-card p-3">
                        <p class="mb-1 text-light-muted small">${dayName}</p>
                        <i class="fa-solid ${dayDesc.icon} text-cyan my-2 fs-4"></i>
                        <p class="mb-0 fw-bold small text-white">${maxTemp}° / ${minTemp}°</p>
                    </div>
                </div>
            `;
        }
    } catch (e) {
        cityNameEl.innerText = "Fetch Error";
    }
}

function getWeatherDescription(code) {
    const mapping = {
        0: { text: "Clear Sky", icon: "fa-sun" },
        1: { text: "Mainly Clear", icon: "fa-cloud-sun" },
        2: { text: "Partly Cloudy", icon: "fa-cloud-sun" },
        3: { text: "Overcast", icon: "fa-cloud" },
        45: { text: "Foggy", icon: "fa-smog" },
        51: { text: "Drizzle", icon: "fa-cloud-rain" },
        61: { text: "Rain", icon: "fa-cloud-showers-heavy" },
        71: { text: "Snow", icon: "fa-snowflake" },
        95: { text: "Thunderstorm", icon: "fa-cloud-bolt" }
    };
    return mapping[code] || { text: "Cloudy", icon: "fa-cloud" };
}