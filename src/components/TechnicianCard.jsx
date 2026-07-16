import { useNavigate } from 'react-router-dom';
import { Zap } from 'lucide-react';
import VerifiedBadge from './VerifiedBadge';
import StarRating from './StarRating';
import { getTechPhoto } from '../utils/techPhoto';

const SPECIALTY_ICONS = {
  'Laptops':             '💻',
  'PCs y Ensamblado':   '🖥️',
  'Redes y WiFi':       '📡',
  'Software y Formateo':'🛠️',
};

const SPECIALTY_COLORS = {
  'Laptops':             'bg-blue-50 text-blue-700',
  'PCs y Ensamblado':   'bg-cyan-50 text-cyan-700',
  'Redes y WiFi':       'bg-teal-50 text-teal-700',
  'Software y Formateo':'bg-purple-50 text-purple-700',
};

export default function TechnicianCard({ technician }) {
  const navigate = useNavigate();
  const { id, Nombre, Especialidad, Zona, Foto, Verificacion, CalificacionPromedio, Disponibilidad } = technician;
  const photoUrl = getTechPhoto(id, Foto);
  const isVerified = Verificacion === 'Verificado';

  return (
    <button
      onClick={() => navigate(`/tecnico/${id}`)}
      className="w-full bg-white rounded-2xl shadow-sm border border-gray-100 p-4 flex items-center gap-4 text-left active:scale-[0.98] transition-transform"
    >
      {/* Avatar */}
      <div className="relative flex-shrink-0">
        <img
          src={photoUrl}
          alt={Nombre}
          className="w-16 h-16 rounded-xl object-cover bg-gray-100"
        />
        {isVerified && (
          <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-verified flex items-center justify-center">
            <span className="text-white text-[10px]">✓</span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <span className="font-semibold text-gray-900 text-base truncate">{Nombre}</span>
          {isVerified && <VerifiedBadge size="sm" />}
        </div>

        <div className="flex items-center gap-2 mt-1 flex-wrap">
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${SPECIALTY_COLORS[Especialidad] || 'bg-gray-100 text-gray-600'}`}>
            {SPECIALTY_ICONS[Especialidad]} {Especialidad}
          </span>
        </div>

        <div className="flex items-center gap-3 mt-2">
          <div className="flex items-center gap-1">
            <StarRating value={CalificacionPromedio} size={12} />
            <span className="text-xs font-semibold text-gray-700">{CalificacionPromedio?.toFixed(1)}</span>
          </div>
        </div>

        {Disponibilidad && (
          <div className="mt-1.5 flex items-center gap-1">
            <div className="w-1.5 h-1.5 rounded-full bg-verified animate-pulse" />
            <span className="text-xs text-verified font-medium">{Disponibilidad}</span>
          </div>
        )}
      </div>
    </button>
  );
}
