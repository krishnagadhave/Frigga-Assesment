const weatherCache = new Map();
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

const WMO_LABELS = {
  0: 'Clear sky',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Foggy ridge',
  48: 'Dense mist',
  51: 'Light drizzle',
  53: 'Moderate drizzle',
  55: 'Heavy drizzle',
  61: 'Light rain',
  63: 'Moderate rain',
  65: 'Heavy rain',
  80: 'Light showers',
  81: 'Moderate showers',
  82: 'Violent showers',
  95: 'Thunderstorm risk',
};

function computeRiskLevel({ rainMm, windKph, weatherCode }) {
  if (weatherCode >= 95 || rainMm >= 12 || windKph >= 38) return 'high';
  if (weatherCode >= 51 || weatherCode === 45 || weatherCode === 48 || rainMm >= 2 || windKph >= 25) {
    return 'moderate';
  }
  return 'low';
}

function buildFallbackWeather(trail) {
  const elevOffset = Math.round((trail.elevationM - 560) / 220);
  const tempC = Math.max(12, 24 - elevOffset);
  const isCaution = trail.safetyStatus === 'caution';
  const isRestricted = trail.safetyStatus === 'restricted';

  return {
    source: 'estimated',
    temperatureC: tempC,
    feelsLikeC: tempC - 1,
    humidityPct: isCaution ? 78 : 54,
    windKph: isRestricted ? 34 : isCaution ? 24 : 14,
    precipitationMm: isRestricted ? 8.5 : isCaution ? 2.1 : 0,
    condition: isRestricted ? 'Dense mist & strong ridge winds' : isCaution ? 'Partly cloudy with ridge mist' : 'Mainly clear',
    riskLevel: isRestricted ? 'high' : isCaution ? 'moderate' : 'low',
    advisory: isRestricted
      ? 'High wind and low visibility expected near the summit plateau. Check forest alerts before departure.'
      : isCaution
        ? 'Light morning fog and damp basalt steps possible. Carry grip shoes and a windcheater.'
        : 'Comfortable trekking conditions expected. Start early to avoid afternoon sun and carry 2L water.',
    updatedAt: new Date().toISOString(),
  };
}

export async function getTrailWeather(trail) {
  const [lng, lat] = trail.location.coordinates;
  const cacheKey = `${lat.toFixed(2)}:${lng.toFixed(2)}`;
  const cached = weatherCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  if (process.env.ENABLE_LIVE_WEATHER === 'false' || process.env.NODE_ENV === 'test') {
    return buildFallbackWeather(trail);
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 3500);

  try {
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}` +
      `&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m` +
      `&timezone=Asia%2FKolkata`;

    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) {
      throw new Error(`Open-Meteo HTTP ${response.status}`);
    }

    const payload = await response.json();
    const current = payload.current;
    if (!current) {
      throw new Error('Missing current weather block');
    }

    const weatherCode = current.weather_code ?? 1;
    const rainMm = Number(current.precipitation ?? 0);
    const windKph = Number(current.wind_speed_10m ?? 0);
    const riskLevel = computeRiskLevel({ rainMm, windKph, weatherCode });

    const data = {
      source: 'open-meteo',
      temperatureC: Math.round(current.temperature_2m),
      feelsLikeC: Math.round(current.apparent_temperature),
      humidityPct: Math.round(current.relative_humidity_2m),
      windKph: Math.round(windKph),
      precipitationMm: Math.round(rainMm * 10) / 10,
      condition: WMO_LABELS[weatherCode] || 'Variable mountain weather',
      riskLevel,
      advisory:
        riskLevel === 'high'
          ? 'Weather risk is elevated. Reconfirm departure with the trek lead and monitor forest alerts.'
          : riskLevel === 'moderate'
            ? 'Expect mist, drizzle, or gusty sections near exposed ridges. Pack a rain layer.'
            : 'Conditions look favorable for trekking. Start early and stay hydrated.',
      updatedAt: current.time || new Date().toISOString(),
    };

    weatherCache.set(cacheKey, { data, expiresAt: Date.now() + CACHE_TTL_MS });
    return data;
  } catch {
    const fallback = buildFallbackWeather(trail);
    weatherCache.set(cacheKey, { data: fallback, expiresAt: Date.now() + 2 * 60 * 1000 });
    return fallback;
  } finally {
    clearTimeout(timeoutId);
  }
}
