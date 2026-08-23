"use client";

import { useEffect, useState, useCallback } from "react";

type GeoResult = { lat: number; lon: number; display_name: string; city: string; state: string };
type SunData = { sunrise: string; sunset: string; dayLength: number };
type AirData = { pm10: number; pm25: number; euIndex: number };
type Holiday = { date: string; name: string; type: string };
type IpGeo = { city: string; region: string; lat: number; lon: number };

const PROVA_CIDADES = [
  { city: "Cravinhos", state: "SP" },
  { city: "Jardinópolis", state: "SP" },
  { city: "São Joaquim da Barra", state: "SP" },
  { city: "Igarapava", state: "SP" },
  { city: "Uberaba", state: "MG" },
  { city: "Araguari", state: "MG" },
  { city: "Catalão", state: "GO" },
  { city: "Campo Alegre", state: "GO" },
  { city: "Cristalina", state: "GO" },
  { city: "Brasília", state: "DF" },
];

async function geocodeCity(city: string, state?: string): Promise<GeoResult | null> {
  try {
    const q = state ? `${city}, ${state}, Brasil` : `${city}, Brasil`;
    const r = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&limit=1&countrycodes=br`, {
      headers: { "User-Agent": "NutriPombos/1.0" }
    });
    const data = await r.json();
    if (!data.length) return null;
    const d = data[0];
    return { lat: +d.lat, lon: +d.lon, display_name: d.display_name, city, state: state || "" };
  } catch { return null; }
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

async function fetchSunData(lat: number, lon: number): Promise<SunData | null> {
  try {
    const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=sunrise,sunset,daylight_duration&timezone=America/Sao_Paulo&forecast_days=1`);
    const j = await r.json();
    if (!j.daily) return null;
    return {
      sunrise: j.daily.sunrise[0]?.split("T")[1]?.slice(0, 5) || "06:00",
      sunset: j.daily.sunset[0]?.split("T")[1]?.slice(0, 5) || "18:00",
      dayLength: Math.round((j.daily.daylight_duration[0] || 43200) / 3600 * 10) / 10,
    };
  } catch { return null; }
}

async function fetchAirQuality(lat: number, lon: number): Promise<AirData | null> {
  try {
    const r = await fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=pm10,pm2_5,european_aqi&timezone=America/Sao_Paulo`);
    const j = await r.json();
    if (!j.current) return null;
    return { pm10: Math.round(j.current.pm10 * 10) / 10, pm25: Math.round(j.current.pm2_5 * 10) / 10, euIndex: Math.round(j.current.european_aqi) };
  } catch { return null; }
}

async function fetchIpGeo(): Promise<IpGeo | null> {
  try {
    const r = await fetch("https://ipapi.co/json/");
    const j = await r.json();
    if (j.error) return null;
    return { city: j.city || "", region: j.region || "", lat: j.latitude || -23.55, lon: j.longitude || -46.63 };
  } catch { return null; }
}

async function fetchHolidays(year: number): Promise<Holiday[]> {
  try {
    const r = await fetch(`https://date.nager.at/api/v3/PublicHolidays/${year}/BR`);
    return (await r.json()).slice(0, 15).map((h: any) => ({ date: h.date, name: h.localName, type: h.type }));
  } catch { return []; }
}

function airLabel(idx: number) {
  if (idx <= 20) return { label: "Boa", cor: "#4ADE80", emoji: "🟢" };
  if (idx <= 40) return { label: "Razoável", cor: "#FBBF24", emoji: "🟡" };
  if (idx <= 60) return { label: "Moderada", cor: "#F97316", emoji: "🟠" };
  if (idx <= 80) return { label: "Ruim", cor: "#EF4444", emoji: "🔴" };
  return { label: "Muito ruim", cor: "#991B1B", emoji: "⚫" };
}

export default function LiveDashboard() {
  const [loading, setLoading] = useState(true);
  const [pombalGeo, setPombalGeo] = useState<IpGeo | null>(null);
  const [sunData, setSunData] = useState<SunData | null>(null);
  const [airData, setAirData] = useState<AirData | null>(null);
  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [distances, setDistances] = useState<{ city: string; km: number }[]>([]);
  const [lastUpdate, setLastUpdate] = useState("");

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const ipGeo = await fetchIpGeo();
      const pombalLat = ipGeo?.lat || -23.55;
      const pombalLon = ipGeo?.lon || -46.63;
      if (ipGeo) setPombalGeo(ipGeo);

      const sun = await fetchSunData(pombalLat, pombalLon);
      if (sun) setSunData(sun);

      const air = await fetchAirQuality(pombalLat, pombalLon);
      if (air) setAirData(air);

      const distPromises = PROVA_CIDADES.map(async (c) => {
        const geo = await geocodeCity(c.city, c.state);
        if (geo) return { city: c.city, km: Math.round(haversineKm(pombalLat, pombalLon, geo.lat, geo.lon)) };
        return null;
      });
      const distResults = await Promise.all(distPromises);
      setDistances(distResults.filter(Boolean) as { city: string; km: number }[]);

      const hols = await fetchHolidays(new Date().getFullYear());
      setHolidays(hols);
      setLastUpdate(new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }));
    } catch (err) { console.error("Live API error:", err); }
    setLoading(false);
  }, []);

  useEffect(() => { loadAll(); }, [loadAll]);

  const hoje = new Date().toISOString().slice(0, 10);
  const proxHoliday = holidays.find(h => h.date >= hoje);
  const isHoliday = holidays.some(h => h.date === hoje);
  const air = airData ? airLabel(airData.euIndex) : null;
  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const sunriseMinutes = sunData ? (+sunData.sunrise.split(":")[0] * 60 + +sunData.sunrise.split(":")[1]) : 360;
  const sunsetMinutes = sunData ? (+sunData.sunset.split(":")[0] * 60 + +sunData.sunset.split(":")[1]) : 1080;
  const hoursUntilSunset = Math.max(0, (sunsetMinutes - nowMinutes) / 60);

  return <div>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
      <div>
        <h1 style={{ fontSize: 22, fontWeight: 900, color: "#EAB308" }}>📡 APIs ao Vivo</h1>
        <p style={{ fontSize: 11, color: "#94A3B8", marginTop: 2 }}>Dados em tempo real • 5 APIs gratuitas • Sem chave</p>
      </div>
      <button onClick={loadAll} disabled={loading} style={{ padding: "8px 16px", borderRadius: 10, fontWeight: 800, fontSize: 11, color: loading ? "#94A3B8" : "#07101f", background: loading ? "#1e293b" : "#EAB308", border: "none", cursor: loading ? "wait" : "pointer" }}>
        {loading ? "⏳ Carregando..." : "🔄 Atualizar"}
      </button>
    </div>

    <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
      {[
        { label: "📍 IP Geolocation", ok: !!pombalGeo, api: "ipapi.co" },
        { label: "🌅 Nascer/Pôr do Sol", ok: !!sunData, api: "Open-Meteo" },
        { label: "🌬️ Qualidade do Ar", ok: !!airData, api: "Open-Meteo AQ" },
        { label: "🗺️ Distâncias Reais", ok: distances.length > 0, api: "Nominatim" },
        { label: "📅 Feriados BR", ok: holidays.length > 0, api: "Nager.Date" },
      ].map(s => <span key={s.label} title={s.api} style={{ padding: "4px 10px", borderRadius: 20, fontSize: 9, fontWeight: 800, color: s.ok ? "#4ADE80" : "#94A3B8", background: s.ok ? "#4ADE8015" : "#ffffff08", border: `1px solid ${s.ok ? "#4ADE8044" : "#ffffff15"}` }}>
        {s.ok ? "✅" : "⏳"} {s.label}
      </span>)}
    </div>

    {pombalGeo && <div style={{ padding: 14, borderRadius: 12, marginBottom: 10, background: "#EAB3080D", border: "1px solid #EAB30844" }}>
      <div style={{ fontSize: 10, fontWeight: 800, color: "#EAB308", marginBottom: 4 }}>📍 POMBAL — Localização Auto-detectada</div>
      <div style={{ fontSize: 15, fontWeight: 800 }}>{pombalGeo.city}, {pombalGeo.region}</div>
      <div style={{ fontSize: 11, color: "#94A3B8" }}>Lat: {pombalGeo.lat.toFixed(4)} • Lon: {pombalGeo.lon.toFixed(4)}</div>
      <div style={{ fontSize: 9, color: "#64748B", marginTop: 3 }}>ipapi.co • Gratuito</div>
    </div>}

    {sunData && <div style={{ padding: 14, borderRadius: 12, marginBottom: 10, background: "#F973160D", border: "1px solid #F9731644" }}>
      <div style={{ fontSize: 10, fontWeight: 800, color: "#F97316", marginBottom: 8 }}>🌅 JANELA DE LUZ — Nascer e Pôr do Sol</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
        <div style={{ padding: 10, borderRadius: 8, background: "#ffffff08" }}>
          <div style={{ fontSize: 9, color: "#94A3B8" }}>🌅 Nascer</div>
          <div style={{ fontSize: 22, fontWeight: 900, color: "#F97316" }}>{sunData.sunrise}</div>
        </div>
        <div style={{ padding: 10, borderRadius: 8, background: "#ffffff08" }}>
          <div style={{ fontSize: 9, color: "#94A3B8" }}>🌇 Pôr do sol</div>
          <div style={{ fontSize: 22, fontWeight: 900, color: "#EF4444" }}>{sunData.sunset}</div>
        </div>
        <div style={{ padding: 10, borderRadius: 8, background: "#ffffff08" }}>
          <div style={{ fontSize: 9, color: "#94A3B8" }}>☀️ Horas de luz</div>
          <div style={{ fontSize: 22, fontWeight: 900, color: "#EAB308" }}>{sunData.dayLength}h</div>
        </div>
      </div>
      <div style={{ marginTop: 8, padding: 8, borderRadius: 8, background: hoursUntilSunset >= 8 ? "#4ADE8012" : hoursUntilSunset >= 4 ? "#FBBF2412" : "#EF444412", border: `1px solid ${hoursUntilSunset >= 8 ? "#4ADE8044" : hoursUntilSunset >= 4 ? "#FBBF2444" : "#EF444444"}` }}>
        <span style={{ fontSize: 12, fontWeight: 800, color: hoursUntilSunset >= 8 ? "#4ADE80" : hoursUntilSunset >= 4 ? "#FBBF24" : "#EF4444" }}>
          {hoursUntilSunset >= 8 ? "✅ Boa janela de soltura" : hoursUntilSunset >= 4 ? "⚠️ Janela curta — soltar com cautela" : "🔴 Não soltar — risco de retorno noturno"}
        </span>
        <div style={{ fontSize: 10, color: "#94A3B8", marginTop: 2 }}>
          {hoursUntilSunset.toFixed(1)}h de luz restantes até o pôr do sol
        </div>
      </div>
      <div style={{ fontSize: 9, color: "#64748B", marginTop: 4 }}>Open-Meteo • daily: sunrise, sunset</div>
    </div>}

    {airData && air && <div style={{ padding: 14, borderRadius: 12, marginBottom: 10, background: `${air.cor}0D`, border: `1px solid ${air.cor}44` }}>
      <div style={{ fontSize: 10, fontWeight: 800, color: air.cor, marginBottom: 8 }}>🌬️ QUALIDADE DO AR — Segurança de Voo</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
        <div style={{ padding: 10, borderRadius: 8, background: "#ffffff08" }}>
          <div style={{ fontSize: 9, color: "#94A3B8" }}>PM2.5</div>
          <div style={{ fontSize: 20, fontWeight: 900, color: air.cor }}>{airData.pm25}</div>
        </div>
        <div style={{ padding: 10, borderRadius: 8, background: "#ffffff08" }}>
          <div style={{ fontSize: 9, color: "#94A3B8" }}>PM10</div>
          <div style={{ fontSize: 20, fontWeight: 900, color: air.cor }}>{airData.pm10}</div>
        </div>
        <div style={{ padding: 10, borderRadius: 8, background: "#ffffff08" }}>
          <div style={{ fontSize: 9, color: "#94A3B8" }}>Índice EU</div>
          <div style={{ fontSize: 20, fontWeight: 900, color: air.cor }}>{airData.euIndex}</div>
        </div>
      </div>
      <div style={{ marginTop: 6, fontSize: 12, fontWeight: 800, color: air.cor }}>
        {air.emoji} Qualidade: {air.label}
        {airData.euIndex > 50 && <span style={{ color: "#EF4444", marginLeft: 8 }}>⚠️ Evitar soltura prolongada</span>}
      </div>
      <div style={{ fontSize: 9, color: "#64748B", marginTop: 4 }}>Open-Meteo Air Quality • Gratuito</div>
    </div>}

    {distances.length > 0 && <div style={{ padding: 14, borderRadius: 12, marginBottom: 10, background: "#3B82F60D", border: "1px solid #3B82F644" }}>
      <div style={{ fontSize: 10, fontWeight: 800, color: "#3B82F6", marginBottom: 8 }}>🗺️ DISTÂNCIAS REAIS — Cidades de Prova</div>
      <div style={{ fontSize: 10, color: "#94A3B8", marginBottom: 6 }}>Coordenadas via Nominatim/OpenStreetMap • Cálculo Haversine</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
        {[...distances].sort((a, b) => a.km - b.km).map(d => {
          const cat = d.km <= 300 ? { label: "⚡ Vel", cor: "#EAB308" } : d.km <= 600 ? { label: "🏃 MF", cor: "#3B82F6" } : { label: "🦅 Fundo", cor: "#F97316" };
          return <div key={d.city} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 10px", borderRadius: 8, background: "#ffffff08", border: `1px solid ${cat.cor}22` }}>
            <div><b style={{ fontSize: 12, color: cat.cor }}>{d.city}</b><span style={{ marginLeft: 6, padding: "2px 6px", borderRadius: 10, fontSize: 9, fontWeight: 800, color: cat.cor, background: `${cat.cor}15` }}>{cat.label}</span></div>
            <b style={{ fontSize: 14, color: "#EAB308" }}>{d.km} km</b>
          </div>;
        })}
      </div>
      <div style={{ fontSize: 9, color: "#64748B", marginTop: 6 }}>Nominatim (OSM) • Gratuito • 1 req/s</div>
    </div>}

    {holidays.length > 0 && <div style={{ padding: 14, borderRadius: 12, marginBottom: 10, background: "#A78BFA0D", border: "1px solid #A78BFA44" }}>
      <div style={{ fontSize: 10, fontWeight: 800, color: "#A78BFA", marginBottom: 8 }}>📅 FERIADOS NACIONAIS — {new Date().getFullYear()}</div>
      {isHoliday && <div style={{ padding: 8, marginBottom: 8, borderRadius: 8, background: "#EF444412", border: "1px solid #EF444444", color: "#EF4444", fontSize: 12, fontWeight: 800 }}>🔴 HOJE É FERIADO — Provas podem ser afetadas</div>}
      {proxHoliday && <div style={{ padding: 8, marginBottom: 8, borderRadius: 8, background: "#EAB30812", border: "1px solid #EAB30844", fontSize: 11 }}>
        <b style={{ color: "#EAB308" }}>🔜 Próximo:</b> <span style={{ color: "#fff" }}>{proxHoliday.name}</span> — {new Date(`${proxHoliday.date}T12:00`).toLocaleDateString("pt-BR")}
      </div>}
      <div style={{ maxHeight: 180, overflowY: "auto" }}>
        {holidays.filter(h => h.date >= hoje).slice(0, 8).map(h => <div key={h.date} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid #ffffff08", fontSize: 11 }}>
          <span style={{ color: "#fff" }}>{h.name}</span>
          <span style={{ color: "#A78BFA" }}>{new Date(`${h.date}T12:00`).toLocaleDateString("pt-BR")}</span>
        </div>)}
      </div>
      <div style={{ fontSize: 9, color: "#64748B", marginTop: 6 }}>Nager.Date • Gratuito</div>
    </div>}

    <div style={{ padding: 14, borderRadius: 12, marginBottom: 10, background: "#22C55E0D", border: "1px solid #22C55E44" }}>
      <div style={{ fontSize: 10, fontWeight: 800, color: "#22C55E", marginBottom: 8 }}>🔗 INTERLIGAÇÃO DAS APIs</div>
      <div style={{ fontSize: 11, lineHeight: 1.7, color: "#CBD5E1" }}>
        <div>📍 <b>IP Geolocation</b> → Coordenadas do pombal → <b>Clima</b>, <b>Sol</b>, <b>Ar</b>, <b>Distâncias</b></div>
        <div>🌅 <b>Nascer/Pôr do Sol</b> → Janela de soltura → <b>Dia da Prova</b>, <b>Alertas</b></div>
        <div>🌤️ <b>Clima</b> → Score + vento → <b>Protocolos</b>, <b>Alimentação</b></div>
        <div>🌬️ <b>Qualidade do Ar</b> → Segurança → <b>Dia da Prova</b></div>
        <div>🗺️ <b>Distâncias</b> → Classificação → <b>Calendário</b>, <b>Mapa</b></div>
        <div>📅 <b>Feriados</b> → Logística → <b>Calendário</b>, <b>Alertas</b></div>
      </div>
    </div>

    {lastUpdate && <div style={{ textAlign: "center", fontSize: 10, color: "#64748B", marginTop: 8 }}>
      🕐 Atualizado: {lastUpdate} • Todas as APIs são gratuitas e não exigem chave
    </div>}
  </div>;
}
