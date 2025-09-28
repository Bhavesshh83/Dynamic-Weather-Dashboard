
const apiKey = "758d6b2e75b31cdfc1d6aa6cedfd8fdc"; // Replace with your OpenWeatherMap API key


const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const geoBtn = document.getElementById("geoBtn");
const unitToggle = document.getElementById("unitToggle");

const locationEl = document.getElementById("location");
const tempEl = document.getElementById("temperature");
const condEl = document.getElementById("condition");
const iconEl = document.getElementById("icon");
const extraEl = document.getElementById("extra");

const hourlyContainer = document.getElementById("hourlyContainer");
const dailyContainer = document.getElementById("dailyContainer");
const favoriteContainer = document.getElementById("favoriteContainer");

const weatherAnimation = document.getElementById("weatherAnimation");

let isCelsius = true;
let favorites = JSON.parse(localStorage.getItem("favorites")) || [];


function setBackground(condition, currentTime, sunrise, sunset) {
    let body = document.body;
    body.className = ""; 

    const isNight = currentTime < sunrise || currentTime > sunset;

    if (isNight) body.classList.add("night");
    else if (condition.includes("Clear")) body.classList.add("sunny");
    else if (condition.includes("Cloud")) body.classList.add("cloudy");
    else if (condition.includes("Rain")) body.classList.add("rainy");
    else if (condition.includes("Snow")) body.classList.add("snow");
    else body.classList.add("sunny");

    updateAnimation(condition, isNight);
}


function updateAnimation(condition, isNight){
    weatherAnimation.innerHTML = ""; 

    
    if(condition.includes("Clear") && !isNight){
        const sun = document.createElement("div");
        sun.className = "sun";
        sun.style.top = "80px";
        sun.style.left = "50%";
        weatherAnimation.appendChild(sun);
    }

    
    if(condition.includes("Cloud")){
        for(let i=0;i<3;i++){
            const cloud = document.createElement("div");
            cloud.className = "cloud";
            cloud.style.top = `${50+i*70}px`;
            cloud.style.left = `${i*150}px`;
            weatherAnimation.appendChild(cloud);
        }
    }

    
    if(condition.includes("Rain")){
        for(let i=0;i<100;i++){
            const drop = document.createElement("div");
            drop.className="rainDrop";
            drop.style.left = Math.random()*window.innerWidth+"px";
            drop.style.animationDuration = 0.5 + Math.random()*0.5+"s";
            weatherAnimation.appendChild(drop);
        }
    }

    
    if(condition.includes("Snow")){
        for(let i=0;i<100;i++){
            const flake = document.createElement("div");
            flake.className="snowFlake";
            flake.style.left = Math.random()*window.innerWidth+"px";
            flake.style.animationDuration = 2 + Math.random()*3+"s";
            weatherAnimation.appendChild(flake);
        }
    }

    
    if(isNight){
        for(let i=0;i<50;i++){
            const star = document.createElement("div");
            star.style.position="absolute";
            star.style.width="2px";
            star.style.height="2px";
            star.style.background="white";
            star.style.top = Math.random()*window.innerHeight+"px";
            star.style.left = Math.random()*window.innerWidth+"px";
            star.style.opacity = Math.random();
            weatherAnimation.appendChild(star);
        }
    }
}


function displayCurrentWeather(data){
    locationEl.textContent = `${data.name}, ${data.sys.country}`;
    tempEl.textContent = `🌡️ ${isCelsius ? data.main.temp.toFixed(1)+'°C' : ((data.main.temp*9/5)+32).toFixed(1)+'°F'}`;
    condEl.textContent = data.weather[0].description;
    iconEl.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
    extraEl.textContent = `💧 Humidity: ${data.main.humidity}% | 💨 Wind: ${data.wind.speed} m/s`;

    setBackground(data.weather[0].main, data.dt, data.sys.sunrise, data.sys.sunset);
}


async function getForecast(lat, lon){
    const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
    const res = await fetch(url);
    const data = await res.json();

    
    hourlyContainer.innerHTML = "";
    data.list.slice(0,12).forEach(hour=>{
        const card = document.createElement("div");
        card.className="forecast-card";
        const time = new Date(hour.dt_txt).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'});
        card.innerHTML=`
            <p>${time}</p>
            <img src="https://openweathermap.org/img/wn/${hour.weather[0].icon}.png" alt="icon"/>
            <p>${isCelsius ? hour.main.temp.toFixed(1)+'°C' : ((hour.main.temp*9/5)+32).toFixed(1)+'°F'}</p>
            <p>${hour.weather[0].main}</p>
        `;
        hourlyContainer.appendChild(card);
    });

    
    dailyContainer.innerHTML = "";
    const daily = {};
    data.list.forEach(item=>{
        const date = item.dt_txt.split(" ")[0];
        if(!daily[date] && item.dt_txt.includes("12:00:00")) daily[date]=item;
    });
    Object.values(daily).forEach(day=>{
        const card = document.createElement("div");
        card.className="forecast-card";
        const dayName = new Date(day.dt_txt).toLocaleDateString(undefined,{weekday:'short'});
        card.innerHTML=`
            <p>${dayName}</p>
            <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}.png" alt="icon"/>
            <p>${isCelsius ? day.main.temp_min.toFixed(1)+'°C / '+day.main.temp_max.toFixed(1)+'°C' :
                            ((day.main.temp_min*9/5)+32).toFixed(1)+'°F / '+((day.main.temp_max*9/5)+32).toFixed(1)+'°F'}</p>
            <p>${day.weather[0].main}</p>
        `;
        dailyContainer.appendChild(card);
    });
}


function renderFavorites(){
    favoriteContainer.innerHTML="";
    favorites.forEach(city=>{
        const card = document.createElement("div");
        card.className="favorite-card";
        card.textContent = city;
        card.onclick=()=>getWeatherByCity(city);
        favoriteContainer.appendChild(card);
    });
}

function addFavorite(city){
    if(!favorites.includes(city)){
        favorites.push(city);
        localStorage.setItem("favorites", JSON.stringify(favorites));
        renderFavorites();
    }
}


async function getWeatherByCity(city){
    try{
        const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`);
        if(!res.ok) throw new Error("City not found");
        const data = await res.json();
        displayCurrentWeather(data);
        getForecast(data.coord.lat, data.coord.lon);
        addFavorite(city);
    }catch(err){ alert(err.message); }
}

function getWeatherByGeo(){
    if(navigator.geolocation){
        navigator.geolocation.getCurrentPosition(async pos=>{
            const lat = pos.coords.latitude;
            const lon = pos.coords.longitude;
            const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`);
            const data = await res.json();
            displayCurrentWeather(data);
            getForecast(lat, lon);
        });
    } else alert("Geolocation not supported by this browser.");
}


searchBtn.addEventListener("click", ()=>{if(cityInput.value) getWeatherByCity(cityInput.value.trim());});
geoBtn.addEventListener("click", getWeatherByGeo);
unitToggle.addEventListener("click", ()=>{
    isCelsius = !isCelsius;
    if(cityInput.value) getWeatherByCity(cityInput.value);
});


renderFavorites();
