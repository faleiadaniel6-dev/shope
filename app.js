// ──────────────────────────────────────────────
//  app.js — Shopee Weather Wear v2
//  Lógica original preservada + sensação térmica + dicas
// ──────────────────────────────────────────────

// Permite buscar também com Enter
document.getElementById("cityInput").addEventListener("keydown", (e) => {
  if (e.key === "Enter") getWeather();
});

// ── Busca o clima na API ──────────────────────
async function getWeather() {
  const city = document.getElementById("cityInput").value.trim();

  if (!city) {
    showError("Por favor, digite o nome de uma cidade.");
    return;
  }

  hideError();
  setLoading(true);

  const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&units=metric&lang=pt_br&appid=${API_KEY}`;

  try {
    const response = await fetch(url);
    const data = await response.json();

    if (data.cod !== 200) {
      showError(friendlyError(data.cod));
      hideWeather();
      return;
    }

    displayWeather(data);

  } catch (err) {
    console.error("Erro de rede:", err);
    showError("Não foi possível conectar. Verifique sua internet.");
    hideWeather();
  } finally {
    setLoading(false);
  }
}

// ── Exibe os dados na tela ───────────────────
function displayWeather(data) {
  const temp      = Math.round(data.main.temp);
  const feelsLike = Math.round(data.main.feels_like); // NOVO
  const humidity  = data.main.humidity;
  const windKph   = Math.round(data.wind.speed * 3.6);
  const desc      = data.weather[0].description;
  const iconCode  = data.weather[0].icon;

  document.getElementById("cityName").textContent    = `${data.name}, ${data.sys.country}`;
  document.getElementById("temperature").textContent = `${temp}°`;
  document.getElementById("humidity").textContent    = `${humidity}%`;
  document.getElementById("wind").textContent        = `${windKph}km/h`;
  document.getElementById("feelsLike").textContent   = `${feelsLike}°C`; // NOVO
  document.getElementById("condition").textContent   = desc;
  document.getElementById("weatherIcon").src         = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
  document.getElementById("weatherIcon").alt         = desc;

  const suggestion = getClothingSuggestion(temp, data.weather[0].main);
  document.getElementById("outfitImg").src           = suggestion.img;
  document.getElementById("outfitImg").alt           = suggestion.season;
  document.getElementById("outfitSeason").textContent = suggestion.season.toUpperCase(); // NOVO
  document.getElementById("outfitText").textContent  = suggestion.text;
  document.getElementById("shopLink").href           = suggestion.link;

  // Preenche tags de peças
  const list = document.getElementById("outfitItems");
  list.innerHTML = "";
  suggestion.items.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    list.appendChild(li);
  });

  // NOVO — dica extra climática
  document.getElementById("tipText").textContent = getDica(temp, data.weather[0].main, humidity);

  showWeather();

  // Scroll suave até o resultado
  setTimeout(() => {
    document.getElementById("weatherBox").scrollIntoView({ behavior: "smooth", block: "start" });
  }, 100);
}

// ── Regras de sugestão de roupa (original) ──────────────
function getClothingSuggestion(temp, weatherMain) {
  if (["Rain", "Drizzle", "Thunderstorm"].includes(weatherMain)) {
    return {
      season: "Chuva",
      text: "Chuva por aí! Proteja-se com capas e calçados impermeáveis.",
      items: ["🧥 Capa de chuva", "👟 Tênis impermeável", "☂️ Guarda-chuva", "👖 Calça comprida"],
      img: "https://images.unsplash.com/photo-1519692933481-e162a57d6721?w=400&q=80",
      link: `${SHOPEE_BASE_URL}/chuva`
    };
  }
  if (temp <= 10) {
    return {
      season: "Frio intenso",
      text: "Muito frio! Camadas são essenciais — não saia sem casaco e cachecol.",
      items: ["🧥 Casaco pesado", "🧣 Cachecol", "🧤 Luvas", "🥾 Bota", "🧢 Gorro"],
      img: "https://images.unsplash.com/photo-1544923246-78954ebe4c1f?w=400&q=80",
      link: `${SHOPEE_BASE_URL}/inverno`
    };
  }
  if (temp <= 18) {
    return {
      season: "Frio ameno",
      text: "Frio leve — uma jaqueta ou moletom já resolvem bem.",
      items: ["🧥 Jaqueta", "👖 Calça jeans", "👟 Tênis", "🧣 Cachecol leve"],
      img: "https://images.unsplash.com/photo-1552902865-b72c031ac5ea?w=400&q=80",
      link: `${SHOPEE_BASE_URL}/outono`
    };
  }
  if (temp <= 26) {
    return {
      season: "Clima ameno",
      text: "Temperatura agradável! Aposte em looks leves e versáteis.",
      items: ["👕 Camiseta", "👖 Calça ou saia", "👟 Tênis", "🕶️ Óculos de sol"],
      img: "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=400&q=80",
      link: `${SHOPEE_BASE_URL}/meia-estacao`
    };
  }
  return {
    season: "Calor",
    text: "Calor total! Roupas leves e respiráveis são a escolha certa.",
    items: ["🩱 Regata", "🩳 Shorts", "👡 Sandália", "🕶️ Óculos de sol", "🧴 Protetor solar"],
    img: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400&q=80",
    link: `${SHOPEE_BASE_URL}/verao`
  };
}

// ── NOVO — dicas extras por condição ──────────────────
function getDica(temp, weatherMain, humidity) {
  if (["Rain", "Drizzle", "Thunderstorm"].includes(weatherMain))
    return "🌧 Guarda-chuva compacto no fundo da bolsa nunca é demais!";
  if (humidity > 80 && temp > 25)
    return "💧 Alta umidade! Prefira tecidos que não grudam, como linho ou viscose.";
  if (temp <= 5)
    return "🥶 Abaixo de 5°C — camadas térmicas internas fazem toda a diferença!";
  if (temp > 32)
    return "☀️ Acima de 32°C — protetor solar FPS 50+ é obrigatório. Renove a cada 2h.";
  if (weatherMain === "Snow")
    return "❄️ Neve! Bota impermeável com solado antiderrapante é essencial.";
  return "✨ Dica: combine conforto com estilo — as melhores peças funcionam para os dois.";
}

// ── Helpers de UI ────────────────────────────
function showWeather() {
  document.getElementById("weatherBox").classList.remove("hidden");
}
function hideWeather() {
  document.getElementById("weatherBox").classList.add("hidden");
}
function showError(msg) {
  const el = document.getElementById("errorMsg");
  el.textContent = msg;
  el.classList.remove("hidden");
}
function hideError() {
  document.getElementById("errorMsg").classList.add("hidden");
}
function setLoading(isLoading) {
  const btn = document.querySelector("#searchBtn .btn-text");
  if (btn) btn.textContent = isLoading ? "Buscando..." : "Buscar";
  document.getElementById("searchBtn").classList.toggle("loading", isLoading);
}

// ── Mensagens de erro amigáveis ──────────────
function friendlyError(cod) {
  const msgs = {
    "404": "Cidade não encontrada. Verifique o nome e tente novamente.",
    "401": "Chave de API inválida. Verifique o arquivo config.js.",
    "429": "Muitas requisições. Aguarde um momento e tente novamente.",
  };
  return msgs[String(cod)] || `Erro inesperado (código ${cod}). Tente novamente.`;
}

// ── PWA — Registra o Service Worker ──────────────────────────
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/service-worker.js')
      .then(() => console.log('[PWA] Service Worker registrado!'))
      .catch(err => console.log('[PWA] Erro:', err));
  });
}
