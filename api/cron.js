import { obtenerClima } from "../lib/clima.js";

export default async function handler(req, res) {
  const { CRON_SECRET, TELEGRAM_TOKEN, TELEGRAM_CHAT_ID, VERCEL_PROJECT_PRODUCTION_URL } = process.env;
    if (!CRON_SECRET || (req.headers.authorization !== `Bearer ${CRON_SECRET}` && req.query.clave !== CRON_SECRET)) {
    return res.status(401).json({ error: "No autorizado" });
  }
  try {
    const c = await obtenerClima();
    const fecha = c.fecha.split("-").reverse().join("/");
    const texto = [
      `${c.icono} Clima en Cañada de Gómez, ${fecha}`,
      `${c.cielo}. Mínima ${c.min}°, máxima ${c.max}°`,
      `Lluvia: ${c.lluvia}%. Ráfagas: ${c.rafagas} km/h`,
      "", ...c.consejos, "",
      `Ver más y unirte al canal: https://${VERCEL_PROJECT_PRODUCTION_URL}`
    ].join("\n");
    const r = await fetch(`https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: TELEGRAM_CHAT_ID, text: texto })
    });
    if (!r.ok) throw new Error(await r.text());
    res.status(200).json({ ok: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Falló el envío, revisá los logs" });
  }
}
