import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle, XCircle, Calendar, Star, MessageSquare, Loader2, Clock } from 'lucide-react';
import VerifiedBadge from '../components/VerifiedBadge';
import StarRating from '../components/StarRating';
import { getTechnician, getCalificacionesByTecnico } from '../services/airtable';
import { getTechPhoto } from '../utils/techPhoto';

const SPECIALTY_EMOJI = {
  'Laptops': '💻',
  'PCs y Ensamblado': '🖥️',
  'Redes y WiFi': '📡',
  'Software y Formateo': '🛠️',
};

export default function TechnicianProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tech, setTech] = useState(null);
  const [calificaciones, setCalificaciones] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const t = await getTechnician(id);
        if (!t) { navigate(-1); return; }
        setTech(t);
        setLoading(false);
        // Load reviews independently — don't block or fail the whole page
        getCalificacionesByTecnico(id)
          .then(setCalificaciones)
          .catch(() => setCalificaciones([]));
      } catch {
        navigate(-1);
        setLoading(false);
      }
    };
    load();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-navy-50">
        <Loader2 size={32} className="animate-spin text-navy-600" />
      </div>
    );
  }

  if (!tech) return null;

  const photoUrl = getTechPhoto(tech.id, tech.Foto);
  const isVerified = tech.Verificacion === 'Verificado';

  return (
    <div className="min-h-screen bg-navy-50 safe-bottom">
      {/* Hero section */}
      <div className="relative bg-navy-600 pb-6">
        <button
          onClick={() => navigate(-1)}
          className="absolute top-12 left-4 z-10 w-10 h-10 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white"
        >
          <ArrowLeft size={20} />
        </button>

        <div className="flex flex-col items-center pt-16 pb-4 px-4">
          {/* Photo */}
          <div className="relative">
            <img
              src={photoUrl}
              alt={tech.Nombre}
              className="w-28 h-28 rounded-3xl object-cover border-4 border-white shadow-xl bg-gray-100"
            />
            {isVerified && (
              <div className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full bg-verified border-2 border-white flex items-center justify-center shadow-lg">
                <span className="text-white text-sm font-bold">✓</span>
              </div>
            )}
          </div>

          <h1 className="text-white text-2xl font-extrabold mt-3 text-center">{tech.Nombre}</h1>
          <p className="text-navy-200 text-sm font-medium mt-0.5">
            {SPECIALTY_EMOJI[tech.Especialidad]} {tech.Especialidad}
          </p>

          <div className="flex items-center gap-2 mt-2">
            <StarRating value={tech.CalificacionPromedio} size={16} />
            <span className="text-white font-bold">{tech.CalificacionPromedio?.toFixed(1)}</span>
            <span className="text-navy-200 text-sm">({calificaciones.length} reseñas)</span>
          </div>

{isVerified && (
            <div className="mt-3">
              <VerifiedBadge size="md" />
            </div>
          )}
        </div>
      </div>

      {/* Info cards */}
      <div className="px-4 mt-4 space-y-4">
        {/* Disponibilidad & Verificacion */}
        <div className="bg-white rounded-2xl shadow-sm p-4">
          <div className="flex items-center gap-2 mb-1">
            <Clock size={15} className="text-navy-600" />
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Disponibilidad</span>
          </div>
          <div className="flex items-center gap-2 mt-1">
            <div className={`w-2 h-2 rounded-full ${tech.Disponibilidad ? 'bg-verified animate-pulse' : 'bg-gray-400'}`} />
            <span className={`font-semibold ${tech.Disponibilidad ? 'text-verified' : 'text-gray-500'}`}>
              {tech.Disponibilidad || 'No disponible hoy'}
            </span>
          </div>
        </div>

        {/* Verificacion section */}
        <div className="bg-white rounded-2xl shadow-sm p-4">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Verificacion de identidad</span>
          </div>

          <div className="space-y-3">
            <VerificationItem
              label="Antecedentes policiales"
              checked={tech.Antecedentes}
              pending={!isVerified}
            />
            <VerificationItem
              label="RUC / Emisión de boleta"
              checked={tech.RUC}
              pending={!isVerified}
            />
            <VerificationItem
              label="DNI verificado"
              checked={isVerified}
              pending={!isVerified}
            />
          </div>

          {!isVerified && (
            <p className="text-xs text-amber-600 bg-amber-50 rounded-lg px-3 py-2 mt-3">
              Este técnico está en proceso de verificación
            </p>
          )}
        </div>

        {/* Description */}
        {tech.Descripcion && (
          <div className="bg-white rounded-2xl shadow-sm p-4">
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Sobre el técnico</p>
            <p className="text-gray-700 text-sm leading-relaxed">{tech.Descripcion}</p>
          </div>
        )}

        {/* Calificaciones */}
        <div className="bg-white rounded-2xl shadow-sm p-4">
          <div className="flex items-center gap-2 mb-3">
            <MessageSquare size={15} className="text-navy-600" />
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
              Reseñas recientes ({calificaciones.length})
            </span>
          </div>

          {calificaciones.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-4">Aún no hay reseñas</p>
          ) : (
            <div className="space-y-4">
              {calificaciones.slice(0, 5).map(cal => (
                <div key={cal.id} className="border-b border-gray-50 pb-3 last:border-0 last:pb-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-sm text-gray-800">{cal.ClienteNombre}</span>
                    <StarRating value={cal.Puntuacion} size={12} />
                  </div>
                  <p className="text-sm text-gray-600 leading-relaxed">{cal.Comentario}</p>
                  <p className="text-xs text-gray-400 mt-1">{formatDate(cal.Fecha)}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Spacer for fixed button */}
        <div className="h-24" />
      </div>

      {/* CTA Button */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] px-4 pb-6 pt-3 bg-gradient-to-t from-navy-50 via-navy-50 to-transparent z-50">
        <button
          onClick={() => navigate(`/reservar/${id}`)}
          className="w-full bg-navy-600 text-white py-4 rounded-2xl font-bold text-lg shadow-xl shadow-navy-600/30 flex items-center justify-center gap-2 active:bg-navy-700 transition-all"
        >
          <Calendar size={20} strokeWidth={2.5} />
          Reservar técnico
        </button>
      </div>
    </div>
  );
}

function VerificationItem({ label, checked, pending }) {
  return (
    <div className="flex items-center gap-3">
      {checked ? (
        <CheckCircle size={18} className="text-verified flex-shrink-0" strokeWidth={2.5} />
      ) : (
        <XCircle size={18} className={`flex-shrink-0 ${pending ? 'text-amber-400' : 'text-gray-300'}`} strokeWidth={2.5} />
      )}
      <span className={`text-sm font-medium ${checked ? 'text-gray-800' : 'text-gray-400'}`}>{label}</span>
      {!checked && pending && (
        <span className="text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full ml-auto">Pendiente</span>
      )}
    </div>
  );
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric' });
}
