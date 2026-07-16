import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ClipboardList, Loader2, RefreshCw, Star, FileText, ChevronRight, X } from 'lucide-react';
import Layout from '../components/Layout';
import StatusProgress from '../components/StatusProgress';
import { getSolicitudesByCliente, getTechnician } from '../services/airtable';
import { useAuth } from '../context/AuthContext';

const STATUS_COLORS = {
  'Solicitado':  'bg-amber-100 text-amber-700',
  'Confirmado':  'bg-blue-100 text-blue-700',
  'En camino':   'bg-orange-100 text-orange-700',
  'Completado':  'bg-verified-bg text-verified',
};

export default function MyRequests() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [solicitudes, setSolicitudes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getSolicitudesByCliente(user?.id);
      setSolicitudes(data);
    } catch {
      setError('No se pudieron cargar tus solicitudes.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const active = solicitudes.filter(s => s.Estado !== 'Completado');
  const completed = solicitudes.filter(s => s.Estado === 'Completado');
  const [showHistorial, setShowHistorial] = useState(false);

  return (
    <Layout>
      <div className="safe-bottom">
        {/* Header */}
        <div className="bg-navy-600 px-4 pt-12 pb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-white text-2xl font-extrabold">Mis servicios</h1>
              <p className="text-navy-200 text-sm mt-0.5">Seguimiento de tus solicitudes</p>
            </div>
            <button
              onClick={load}
              className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center text-white"
            >
              <RefreshCw size={16} />
            </button>
          </div>
        </div>

        <div className="px-4 py-4">
          {loading && (
            <div className="flex flex-col items-center py-16 gap-3">
              <Loader2 size={28} className="animate-spin text-navy-600" />
              <p className="text-sm text-gray-500">Cargando tus servicios...</p>
            </div>
          )}

          {error && (
            <div className="text-center py-10">
              <p className="text-gray-500 text-sm mb-3">{error}</p>
              <button onClick={load} className="text-navy-600 font-semibold text-sm border border-navy-200 px-4 py-2 rounded-xl">
                Reintentar
              </button>
            </div>
          )}

          {!loading && !error && solicitudes.length === 0 && (
            <div className="text-center py-16">
              <div className="w-20 h-20 bg-navy-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <ClipboardList size={32} className="text-navy-400" />
              </div>
              <h3 className="font-bold text-gray-700 text-lg">Sin solicitudes aún</h3>
              <p className="text-gray-400 text-sm mt-1 max-w-xs mx-auto">
                Cuando reserves un técnico, aquí podrás hacer seguimiento de tu servicio en tiempo real.
              </p>
              <button
                onClick={() => navigate('/')}
                className="mt-5 bg-navy-600 text-white px-6 py-3 rounded-xl font-bold text-sm shadow-lg shadow-navy-600/25"
              >
                Buscar técnico ahora
              </button>
            </div>
          )}

          {!loading && !error && (
            <div className="space-y-6">
              {active.length > 0 && (
                <section>
                  <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
                    En curso ({active.length})
                  </h2>
                  <div className="space-y-4">
                    {active.map(sol => (
                      <SolicitudCard
                        key={sol.id}
                        solicitud={sol}
                        navigate={navigate}
                        onSelect={() => setSelected(sol)}
                      />
                    ))}
                  </div>
                </section>
              )}
              {completed.length > 0 && (
                <section>
                  <button
                    onClick={() => setShowHistorial(v => !v)}
                    className="w-full flex items-center justify-between px-4 py-3 bg-white rounded-2xl border border-gray-100 shadow-sm"
                  >
                    <div className="flex items-center gap-2">
                      <FileText size={16} className="text-navy-600" />
                      <span className="font-bold text-gray-800 text-sm">Historial</span>
                      <span className="text-xs font-semibold text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                        {completed.length}
                      </span>
                    </div>
                    <ChevronRight
                      size={16}
                      className={`text-gray-400 transition-transform duration-200 ${showHistorial ? 'rotate-90' : ''}`}
                    />
                  </button>
                  {showHistorial && (
                    <div className="space-y-4 mt-3">
                      {completed.map(sol => (
                        <SolicitudCard key={sol.id} solicitud={sol} navigate={navigate} />
                      ))}
                    </div>
                  )}
                </section>
              )}
            </div>
          )}
        </div>
      </div>

      {selected && (
        <ServiceSheet solicitud={selected} onClose={() => setSelected(null)} />
      )}
    </Layout>
  );
}

function SolicitudCard({ solicitud, navigate, onSelect }) {
  const { id, TecnicoNombre, TipoAveria, Fecha, Hora, Estado, ReporteReparacion, Calificado } = solicitud;
  const isCompleted = Estado === 'Completado';
  const [showReporte, setShowReporte] = useState(false);

  return (
    <div className={`bg-white rounded-2xl shadow-sm overflow-hidden border ${isCompleted ? 'border-verified-light' : 'border-gray-100'}`}>
      <div
        className={onSelect ? 'cursor-pointer active:bg-gray-50 transition-colors' : ''}
        onClick={onSelect}
      >
        <div className="px-4 pt-4 pb-3">
          <div className="flex items-start justify-between gap-2 mb-1">
            <div>
              <p className="font-bold text-gray-900 text-base leading-tight">{TecnicoNombre}</p>
              <p className="text-sm text-gray-500 mt-0.5">{TipoAveria}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className={`text-xs font-bold px-2.5 py-1 rounded-full flex-shrink-0 ${STATUS_COLORS[Estado] || 'bg-gray-100 text-gray-600'}`}>
                {Estado}
              </span>
              {onSelect && <ChevronRight size={14} className="text-gray-400 flex-shrink-0" />}
            </div>
          </div>
          <p className="text-xs text-gray-400 mt-1">{formatDate(Fecha)} · {Hora}</p>
        </div>
        <div className="px-4 pb-4">
          <StatusProgress estado={Estado} />
        </div>
      </div>

      {isCompleted && ReporteReparacion && showReporte && (
        <div className="mx-4 mb-3 bg-navy-50 rounded-xl p-3">
          <p className="text-xs font-bold text-navy-600 mb-1 uppercase tracking-wide">Reporte de reparación</p>
          <p className="text-sm text-gray-700 leading-relaxed">{ReporteReparacion}</p>
        </div>
      )}

      {isCompleted && (
        <div className="border-t border-gray-50 px-4 py-3 space-y-2">
          {ReporteReparacion && (
            <button
              onClick={() => setShowReporte(v => !v)}
              className="w-full flex items-center gap-2 text-sm text-navy-600 font-semibold py-2 px-3 rounded-xl bg-navy-50 hover:bg-navy-100 transition-colors"
            >
              <FileText size={15} />
              {showReporte ? 'Ocultar reporte' : 'Ver reporte de reparación'}
              <ChevronRight size={14} className={`ml-auto transition-transform ${showReporte ? 'rotate-90' : ''}`} />
            </button>
          )}
          {!Calificado && (
            <button
              onClick={() => navigate(`/calificar/${id}`)}
              className="w-full flex items-center gap-2 text-sm text-amber-700 font-semibold py-2 px-3 rounded-xl bg-amber-50 hover:bg-amber-100 transition-colors"
            >
              <Star size={15} />
              Calificar el servicio
              <ChevronRight size={14} className="ml-auto" />
            </button>
          )}
          {Calificado && (
            <div className="text-xs text-gray-400 text-center py-1">
              ✓ Ya calificaste este servicio
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ServiceSheet({ solicitud, onClose }) {
  const [tech, setTech] = useState(null);
  const [techReady, setTechReady] = useState(false);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    if (solicitud.TecnicoId) {
      getTechnician(solicitud.TecnicoId)
        .then(setTech)
        .catch(() => {})
        .finally(() => setTechReady(true));
    } else {
      setTechReady(true);
    }
    return () => { document.body.style.overflow = ''; };
  }, [solicitud.TecnicoId]);

  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-40" onClick={onClose} />
      <div
        className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-white rounded-t-3xl z-50 shadow-2xl"
        style={{ maxHeight: '88vh', display: 'flex', flexDirection: 'column' }}
      >
        <div className="flex justify-center pt-3 pb-1 flex-shrink-0">
          <div className="w-10 h-1 bg-gray-300 rounded-full" />
        </div>

        <div className="overflow-y-auto flex-1">
          <div className="flex items-start justify-between px-5 pt-2 pb-3">
            <div>
              <h3 className="font-extrabold text-gray-900 text-lg leading-tight">{solicitud.TecnicoNombre}</h3>
              <p className="text-sm text-gray-500 mt-0.5">{solicitud.TipoAveria}</p>
              <span className={`inline-block mt-1.5 text-xs font-bold px-2.5 py-0.5 rounded-full ${STATUS_COLORS[solicitud.Estado] || 'bg-gray-100 text-gray-600'}`}>
                {solicitud.Estado}
              </span>
            </div>
            <button
              onClick={onClose}
              className="w-9 h-9 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1"
            >
              <X size={18} className="text-gray-600" />
            </button>
          </div>

          <div className="px-5 pb-3">
            {techReady ? (
              <MiniMap
                clientAddress={solicitud.DireccionCliente}
                techZona={tech?.Zona}
              />
            ) : (
              <div className="rounded-xl bg-gray-100 flex flex-col items-center justify-center gap-2" style={{ height: 190 }}>
                <Loader2 size={22} className="animate-spin text-navy-600" />
                <p className="text-xs text-gray-400">Cargando mapa...</p>
              </div>
            )}
          </div>

          <div className="px-5 pb-8">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Resumen del servicio</p>
            <div className="bg-gray-50 rounded-2xl p-4 space-y-3.5">
              <SheetRow icon="🔧" label="Servicio" value={solicitud.TipoAveria} />
              <SheetRow icon="📅" label="Fecha" value={formatDate(solicitud.Fecha)} />
              <SheetRow icon="🕐" label="Hora" value={solicitud.Hora} />
              <SheetRow icon="📍" label="Dirección" value={solicitud.DireccionCliente} />
              <SheetRow icon="👤" label="Nombre" value={solicitud.NombreCliente} />
              <SheetRow icon="📞" label="Teléfono" value={solicitud.TelefonoCliente} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function MiniMap({ clientAddress, techZona }) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const [mapReady, setMapReady] = useState(false);
  const [clientLatLng, setClientLatLng] = useState(null);
  const [techLatLng, setTechLatLng] = useState(null);

  const flyTo = (latlng) => {
    if (mapInstanceRef.current && latlng) {
      mapInstanceRef.current.flyTo(latlng, 17, { duration: 0.8 });
    }
  };

  useEffect(() => {
    let cancelled = false;

    async function init() {
      if (!mapRef.current) return;

      if (!window.L) {
        await new Promise(resolve => {
          if (!document.getElementById('leaflet-css')) {
            const link = document.createElement('link');
            link.id = 'leaflet-css';
            link.rel = 'stylesheet';
            link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
            document.head.appendChild(link);
          }
          const s = document.createElement('script');
          s.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
          s.onload = resolve;
          document.head.appendChild(s);
        });
      }
      if (cancelled || !mapRef.current) return;

      const L = window.L;
      const map = L.map(mapRef.current, { zoomControl: false, attributionControl: false });
      mapInstanceRef.current = map;
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);

      const makeDotIcon = (bg) => L.divIcon({
        className: '',
        html: `<div style="width:16px;height:16px;background:${bg};border:3px solid white;border-radius:50%;box-shadow:0 2px 6px rgba(0,0,0,0.45)"></div>`,
        iconSize: [16, 16],
        iconAnchor: [8, 8],
        popupAnchor: [0, -12],
      });

      const makePersonIcon = (bg) => L.divIcon({
        className: '',
        html: `<div style="width:28px;height:28px;background:${bg};border:3px solid white;border-radius:50%;box-shadow:0 2px 8px rgba(0,0,0,0.4);display:flex;align-items:center;justify-content:center"><svg width="14" height="14" viewBox="0 0 24 24" fill="white"><circle cx="12" cy="7" r="4"/><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8" stroke="white" stroke-width="2" fill="none" stroke-linecap="round"/></svg></div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
        popupAnchor: [0, -16],
      });

      const markers = [];

      if (clientAddress) {
        try {
          const r = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(clientAddress + ' Trujillo Peru')}&format=json&limit=1&countrycodes=pe`);
          const d = await r.json();
          if (d[0] && !cancelled) {
            const ll = [+d[0].lat, +d[0].lon];
            setClientLatLng(ll);
            markers.push(
              L.marker(ll, { icon: makePersonIcon('#1e3a5f') })
                .bindPopup('<b>Tu dirección</b>')
                .addTo(map)
            );
          }
        } catch {}
      }

      const techQuery = techZona ? `${techZona} Trujillo Peru` : 'Trujillo La Libertad Peru';
      try {
        const r2 = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(techQuery)}&format=json&limit=1&countrycodes=pe`);
        const d2 = await r2.json();
        if (d2[0] && !cancelled) {
          const ll2 = [+d2[0].lat, +d2[0].lon];
          setTechLatLng(ll2);
          markers.push(
            L.marker(ll2, { icon: makeDotIcon('#16a34a') })
              .bindPopup('<b>Técnico</b>')
              .addTo(map)
          );
        }
      } catch {}

      if (!cancelled) {
        if (markers.length > 1) {
          map.fitBounds(L.featureGroup(markers).getBounds().pad(0.35));
        } else if (markers.length === 1) {
          map.setView(markers[0].getLatLng(), 15);
        } else {
          map.setView([-8.1116, -79.0287], 13);
        }
        setMapReady(true);
      }
    }

    init().catch(() => setMapReady(true));

    return () => {
      cancelled = true;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [clientAddress, techZona]);

  return (
    <div>
      <div className="relative rounded-xl overflow-hidden border border-gray-100" style={{ height: 190 }}>
        {!mapReady && (
          <div className="absolute inset-0 bg-gray-100 flex flex-col items-center justify-center z-10 gap-2">
            <Loader2 size={22} className="animate-spin text-navy-600" />
            <p className="text-xs text-gray-400">Cargando mapa...</p>
          </div>
        )}
        <div ref={mapRef} style={{ height: '100%', width: '100%' }} />
      </div>
      <div className="flex items-center gap-4 mt-2.5">
        <button
          onClick={() => flyTo(clientLatLng)}
          disabled={!clientLatLng}
          className="flex items-center gap-1.5 disabled:opacity-40"
        >
          <div className="w-3 h-3 rounded-full bg-navy-600 flex-shrink-0" />
          <span className="text-xs text-gray-500 underline-offset-2 hover:underline">Tu dirección</span>
        </button>
        <button
          onClick={() => flyTo(techLatLng)}
          disabled={!techLatLng}
          className="flex items-center gap-1.5 disabled:opacity-40"
        >
          <div className="w-3 h-3 rounded-full bg-verified flex-shrink-0" />
          <span className="text-xs text-gray-500 underline-offset-2 hover:underline">Técnico</span>
        </button>
      </div>
    </div>
  );
}

function SheetRow({ icon, label, value }) {
  if (!value) return null;
  return (
    <div className="flex items-start gap-3">
      <span className="text-base mt-0.5 flex-shrink-0">{icon}</span>
      <div>
        <p className="text-xs text-gray-400">{label}</p>
        <p className="text-sm font-semibold text-gray-800">{value}</p>
      </div>
    </div>
  );
}

function formatDate(str) {
  if (!str) return '';
  const d = new Date(str + 'T00:00:00');
  return d.toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'long' });
}
