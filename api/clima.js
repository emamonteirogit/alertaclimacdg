import { obtenerClima } from "../lib/clima.js";

export default async function handler(req, res) {
  try {
    const clima = await obtenerClima();
    res.setHeader("Cache-Control", "s-maxage=1800");
    res.status(200).json({ ...clima, canal: process.env.CANAL_URL || "" });
  } catch (e) {
    res.status(502).json({ error: "No se pudo obtener el pronóstico" });
  }
}
