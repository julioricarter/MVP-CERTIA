import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2, CheckCircle2, Calendar, Clock, Wrench, User, Phone, MapPin } from 'lucide-react';
import { getTechnician, createSolicitud } from '../services/airtable';
import { useAuth } from '../context/AuthContext';

const AVERIAS_BY_ESP = {
  'Laptops': [
    'Laptop no enciende',
    'Pantalla rota o sin imagen',
    'Teclado o touchpad dañado',
    'Batería no carga',
    'Laptop lenta o con virus',
    'Bisagra o chasis roto',
    'Otro',
  ],
  'PCs y Ensamblado': [
    'PC no enciende',
    'Pantalla sin señal',
    'Ensamblado de PC nueva',
    'Cambio de disco duro / SSD',
    'Ampliación de RAM',
    'Limpieza y mantenimiento preventivo',
    'Otro',
  ],
  'Redes y WiFi': [
    'WiFi lento o sin señal',
    'Configuración de router',
    'Instalación de repetidor WiFi',
    'Red no conecta a internet',
    'Instalación de cámaras IP',
    'Cableado de red en casa',
    'Otro',
  ],
  'Software y Formateo': [
    'Formateo e instalación de Windows',
    'Eliminación de virus y malware',
    'Recuperación de datos perdidos',
    'Instalación de programas',
    'Windows lento o con errores',
    'Configuración de Office / correo',
    'Otro',
  ],
};

const TODAY = new Date().toISOString().split('T')[0];
const MAX_DATE = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

const HOURS = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'];

export default function BookingForm() {
  const { id: tecnicoId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [tech, setTech] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const [tipoAveria, setTipoAveria] = useState('');
  const [fecha, setFecha] = useState('');
  const [hora, setHora] = useState('');
  const [nombre, setNombre] = useState(user?.Nombre || '');
  const [telefono, setTelefono] = useState(user?.Telefono || '');
  const [direccion, setDireccion] = useState(user?.Direccion || '');

  useEffect(() => {
    getTechnician(tecnicoId)
      .then(setTech)
      .catch(() => navigate(-1))
      .finally(() => setLoading(false));
  }, [tecnicoId]);

  const averias = tech ? (AVERIAS_BY_ESP[tech.Especialidad] || AVERIAS_BY_ESP['Gasfitería']) : [];
  const canSubmit = tipoAveria && fecha && hora && nombre && telefono && direccion;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;
    setSubmitting(true);

    try {
      await createSolicitud({
        ClienteId: user?.id,
        TecnicoId: tecnicoId,
        TecnicoNombre: tech?.Nombre,
        TipoAveria: tipoAveria,
        Fecha: fecha,
        Hora: hora,
        Estado: 'Solicitado',
        NombreCliente: nombre,
        TelefonoCliente: telefono,
        DireccionCliente: direccion,
        ReporteReparacion: '',
        Calificado: false,
      });
      setSuccess(true);
    } catch (err) {
      alert(`Error al crear la solicitud: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 size={32} className="animate-spin text-navy-600" />
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen bg-navy-50 flex flex-col items-center justify-center px-6 text-center">
        <div className="w-20 h-20 bg-verified-bg rounded-full flex items-center justify-center mb-5">
          <CheckCircle2 size={40} className="text-verified" />
        </div>
        <h2 className="text-2xl font-extrabold text-gray-900">¡Solicitud enviada!</h2>
        <p className="text-gray-500 text-sm mt-2 max-w-xs leading-relaxed">
          Hemos enviado tu solicitud a <span className="font-semibold text-gray-700">{tech?.Nombre}</span>. Te confirmaremos por WhatsApp en breve.
        </p>

        <div className="bg-white rounded-2xl shadow-sm p-5 mt-6 w-full max-w-sm text-left space-y-3">
          <SummaryRow icon={<Wrench size={15} />} label="Servicio" value={tipoAveria} />
          <SummaryRow icon={<Calendar size={15} />} label="Fecha" value={formatDate(fecha)} />
          <SummaryRow icon={<Clock size={15} />} label="Hora" value={hora} />
          <SummaryRow icon={<MapPin size={15} />} label="Dirección" value={direccion} />
        </div>

        <button
          onClick={() => navigate('/solicitudes')}
          className="mt-6 w-full max-w-sm bg-navy-600 text-white py-4 rounded-2xl font-bold text-base shadow-lg shadow-navy-600/25"
        >
          Ver mis solicitudes
        </button>
        <button
          onClick={() => navigate('/')}
          className="mt-3 text-sm text-gray-500 font-medium"
        >
          Volver al inicio
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-navy-50">
      {/* Header */}
      <div className="bg-navy-600 px-4 pt-12 pb-5">
        <button onClick={() => navigate(-1)} className="w-9 h-9 bg-white/20 rounded-full flex items-center justify-center text-white mb-3">
          <ArrowLeft size={18} />
        </button>
        <h1 className="text-white text-xl font-extrabold">Reservar técnico</h1>
        {tech && (
          <p className="text-navy-200 text-sm mt-0.5">
            {tech.Nombre} · {tech.Especialidad}
          </p>
        )}
      </div>

      <form id="booking-form" onSubmit={handleSubmit} className="px-4 py-5 space-y-4 pb-32">
        {/* Tipo de avería */}
        <Card title="¿Qué necesitas reparar?" icon={<Wrench size={15} className="text-navy-600" />}>
          <div className="grid grid-cols-1 gap-2">
            {averias.map(a => (
              <button
                key={a}
                type="button"
                onClick={() => setTipoAveria(a)}
                className={`text-left px-4 py-3 rounded-xl border text-sm font-medium transition-all ${
                  tipoAveria === a
                    ? 'bg-navy-600 text-white border-navy-600 shadow-md'
                    : 'bg-white text-gray-700 border-gray-200 hover:border-navy-300'
                }`}
              >
                {a}
              </button>
            ))}
          </div>
        </Card>

        {/* Fecha y hora */}
        <Card title="Fecha y hora" icon={<Calendar size={15} className="text-navy-600" />}>
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">Fecha</label>
              <input
                type="date"
                value={fecha}
                onChange={e => setFecha(e.target.value)}
                min={TODAY}
                max={MAX_DATE}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-navy-400 bg-white"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">Hora</label>
              <div className="grid grid-cols-4 gap-2">
                {HOURS.map(h => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => setHora(h)}
                    className={`py-2.5 rounded-xl text-sm font-semibold border transition-all ${
                      hora === h
                        ? 'bg-navy-600 text-white border-navy-600'
                        : 'bg-white text-gray-700 border-gray-200 hover:border-navy-300'
                    }`}
                  >
                    {h}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Card>

        {/* Datos de contacto */}
        <Card title="Tus datos de contacto" icon={<User size={15} className="text-navy-600" />}>
          <div className="space-y-3">
            <Field
              label="Nombre completo"
              icon={<User size={14} className="text-gray-400" />}
              value={nombre}
              onChange={setNombre}
              placeholder="Tu nombre"
              required
            />
            <Field
              label="Celular"
              icon={<Phone size={14} className="text-gray-400" />}
              value={telefono}
              onChange={setTelefono}
              placeholder="9XXXXXXXX"
              type="tel"
              required
            />
            <AddressAutocomplete value={direccion} onChange={setDireccion} />
          </div>
        </Card>
      </form>

      {/* Submit */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] px-4 pb-8 pt-4 bg-gradient-to-t from-navy-50 via-navy-50 to-transparent z-50">
        <button
          type="submit"
          form="booking-form"
          disabled={!canSubmit || submitting}
          className="w-full bg-navy-600 text-white py-4 rounded-2xl font-bold text-base shadow-xl shadow-navy-600/25 flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed transition-all active:bg-navy-700"
        >
          {submitting ? (
            <Loader2 size={20} className="animate-spin" />
          ) : (
            <>
              <CheckCircle2 size={20} strokeWidth={2.5} />
              Confirmar reserva
            </>
          )}
        </button>
        {!canSubmit && (
          <p className="text-center text-xs text-gray-400 mt-2">Completa todos los campos para continuar</p>
        )}
      </div>
    </div>
  );
}

function Card({ title, icon, children }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm p-4">
      <div className="flex items-center gap-2 mb-3">
        {icon}
        <h3 className="font-bold text-gray-800 text-sm">{title}</h3>
      </div>
      {children}
    </div>
  );
}

function Field({ label, icon, value, onChange, placeholder, type = 'text', required }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">{label}</label>
      <div className="relative">
        <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">{icon}</div>
        <input
          type={type}
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          required={required}
          className="w-full pl-9 pr-4 py-3 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-navy-400 bg-white placeholder:text-gray-400"
        />
      </div>
    </div>
  );
}

function SummaryRow({ icon, label, value }) {
  return (
    <div className="flex items-start gap-3">
      <div className="text-navy-600 mt-0.5">{icon}</div>
      <div>
        <p className="text-xs text-gray-400 font-medium">{label}</p>
        <p className="text-sm text-gray-800 font-semibold">{value}</p>
      </div>
    </div>
  );
}

function AddressAutocomplete({ value, onChange }) {
  const [suggestions, setSuggestions] = useState([]);
  const [searching, setSearching] = useState(false);
  const [validated, setValidated] = useState(false);
  const timerRef = useRef(null);
  const wrapperRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setSuggestions([]);
      }
    };
    document.addEventListener('pointerdown', handleOutside);
    return () => document.removeEventListener('pointerdown', handleOutside);
  }, []);

  const search = async (q) => {
    if (q.length < 5) { setSuggestions([]); return; }
    setSearching(true);
    try {
      const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q + ' Trujillo Peru')}&format=json&limit=5&countrycodes=pe&accept-language=es`;
      const res = await fetch(url);
      const data = await res.json();
      setSuggestions(data);
    } catch {
      setSuggestions([]);
    } finally {
      setSearching(false);
    }
  };

  const handleChange = (e) => {
    const val = e.target.value;
    onChange(val);
    setValidated(false);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => search(val), 450);
  };

  const handleSelect = (place) => {
    const parts = place.display_name.split(', ');
    const short = parts.slice(0, 3).join(', ');
    onChange(short);
    setSuggestions([]);
    setValidated(true);
  };

  return (
    <div ref={wrapperRef}>
      <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">
        Dirección del servicio
      </label>
      <div className="relative">
        <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
          <MapPin size={14} className={validated ? 'text-green-500' : 'text-gray-400'} />
        </div>
        <input
          type="text"
          value={value}
          onChange={handleChange}
          placeholder="Av. San Andrés 123, San Andrés I"
          required
          className="w-full pl-9 pr-9 py-3 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-navy-400 bg-white placeholder:text-gray-400"
        />
        {searching && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            <Loader2 size={14} className="animate-spin text-gray-400" />
          </div>
        )}
        {validated && !searching && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            <CheckCircle2 size={14} className="text-green-500" />
          </div>
        )}
        {suggestions.length > 0 && (
          <ul className="absolute z-50 top-full mt-1 left-0 right-0 bg-white rounded-xl border border-gray-200 shadow-lg max-h-52 overflow-y-auto">
            {suggestions.map((s, i) => {
              const [line1, ...rest] = s.display_name.split(', ');
              return (
                <li key={i}>
                  <button
                    type="button"
                    onPointerDown={(e) => { e.preventDefault(); handleSelect(s); }}
                    className="w-full text-left px-4 py-3 hover:bg-blue-50 active:bg-blue-100 border-b border-gray-100 last:border-0"
                  >
                    <p className="text-sm font-medium text-gray-800">{line1}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{rest.slice(0, 2).join(', ')}</p>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      {validated && (
        <p className="text-xs text-green-600 mt-1.5 flex items-center gap-1">
          <CheckCircle2 size={11} />
          Dirección validada con OpenStreetMap
        </p>
      )}
    </div>
  );
}

function formatDate(str) {
  if (!str) return '';
  const d = new Date(str + 'T00:00:00');
  return d.toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'long' });
}
