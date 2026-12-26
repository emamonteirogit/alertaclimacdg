const URL_CLIMA = "https://api.open-meteo.com/v1/forecast?latitude=-32.816&longitude=-61.395" +
  "&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_gusts_10m_max,uv_index_max" +
  "&timezone=America%2FArgentina%2FCordoba&forecast_days=1";

function cielo(c) {
  if (c >= 95) return ["⛈️", "Tormentas"];
  if (c >= 80) return ["🌦️", "Chaparrones"];
  if (c >= 71 && c <= 77) return ["❄️", "Nieve"];
  if (c >= 51) return ["🌧️", "Lluvia"];
  if (c >= 45) return ["🌫️", "Niebla"];
  if (c >= 2) return ["⛅", "Nublado"];
  return ["☀️", "Despejado"];
}

export async function obtenerClima() {
  const r = await fetch(URL_CLIMA);
  if (!r.ok) throw new Error("Open-Meteo respondió " + r.status);
  const d = (await r.json()).daily;
  const c = {
    fecha: d.time[0],
    codigo: d.weather_code[0],
    max: Math.round(d.temperature_2m_max[0]),
    min: Math.round(d.temperature_2m_min[0]),
    lluvia: d.precipitation_probability_max[0] ?? 0,
    rafagas: Math.round(d.wind_gusts_10m_max[0]),
    uv: Math.round(d.uv_index_max[0])
  };
  [c.icono, c.cielo] = cielo(c.codigo);
  c.consejos = consejos(c);
  return c;
}

function consejos(c) {
  const t = [];
  if (c.codigo >= 95) t.push("🚗 Guardá el auto bajo techo: hay tormentas y podría caer granizo.");
  else if (c.rafagas >= 60) t.push("🚗 No dejes el auto bajo árboles ni carteles: viento fuerte.");
  if (c.lluvia >= 50 || c.codigo >= 51) t.push("☂️ No salgas sin paraguas.");
  else if (c.lluvia >= 25) t.push("🌂 Puede llover: llevá paraguas por las dudas.");
  if (c.min <= 3) t.push("🥶 Riesgo de helada: abrigate y cubrí las plantas.");
  else if (c.min <= 10) t.push("🧥 Salí abrigado, la mañana está fresca.");
  if (c.max >= 32) t.push("🥵 Mucho calor: hidratate y buscá sombra para el auto.");
  if (c.uv >= 6) t.push("🧴 Usá protector solar.");
  if (!t.length) t.push("😎 Día tranquilo, sin precauciones especiales.");
  return t;
}
