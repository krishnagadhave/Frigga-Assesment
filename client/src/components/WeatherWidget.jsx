import { CloudSun, Droplets, Wind } from 'lucide-react';

export function WeatherWidget({ weather }) {
  if (!weather) return null;

  const riskBadge =
    weather.riskLevel === 'high'
      ? 'badge-restricted'
      : weather.riskLevel === 'moderate'
        ? 'badge-caution'
        : 'badge-open';

  return (
    <div className="weather-box">
      <div className="weather-top">
        <div>
          <div style={{ fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.07em', opacity: 0.78 }}>
            Trail Weather · {weather.source === 'open-meteo' ? 'Live (Open-Meteo)' : 'Estimated'}
          </div>
          <div className="weather-temp">{weather.temperatureC}°C</div>
          <div style={{ fontSize: '0.9rem', opacity: 0.92, marginTop: '0.2rem' }}>
            {weather.condition}
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <CloudSun size={30} color="#f4d1b5" />
          <div style={{ marginTop: '0.4rem' }}>
            <span className={`badge ${riskBadge}`}>Risk: {weather.riskLevel}</span>
          </div>
        </div>
      </div>

      <div className="weather-metrics">
        <div className="weather-metric">
          <div style={{ opacity: 0.75, fontSize: '0.74rem' }}>Wind</div>
          <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <Wind size={13} />
            {weather.windKph} km/h
          </div>
        </div>
        <div className="weather-metric">
          <div style={{ opacity: 0.75, fontSize: '0.74rem' }}>Humidity</div>
          <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <Droplets size={13} />
            {weather.humidityPct}%
          </div>
        </div>
        <div className="weather-metric">
          <div style={{ opacity: 0.75, fontSize: '0.74rem' }}>Rain</div>
          <div style={{ fontWeight: 700 }}>{weather.precipitationMm} mm</div>
        </div>
      </div>

      <p style={{ fontSize: '0.84rem', opacity: 0.88 }}>{weather.advisory}</p>
    </div>
  );
}
