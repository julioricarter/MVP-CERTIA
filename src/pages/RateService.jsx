import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2, CheckCircle2, Send } from 'lucide-react';
import StarRating from '../components/StarRating';
import { createCalificacion, getSolicitud, updateSolicitud } from '../services/airtable';
import { useAuth } from '../context/AuthContext';

export default function RateService() {
  const { id: solicitudId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [solicitud, setSolicitud] = useState(null);
  const [puntuacion, setPuntuacion] = useState(0);
  const [comentario, setComentario] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    getSolicitud(solicitudId)
      .then(data => setSolicitud(data || { id: solicitudId, TecnicoNombre: 'El técnico', TipoAveria: 'Servicio realizado' }))
      .catch(() => setSolicitud({ id: solicitudId, TecnicoNombre: 'El técnico', TipoAveria: 'Servicio realizado' }));
  }, [solicitudId]);

  const LABELS = ['', 'Malo', 'Regular', 'Bueno', 'Muy bueno', 'Excelente'];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!puntuacion) return;
    setSubmitting(true);

    try {
      await createCalificacion({
        SolicitudId: solicitudId,
        TecnicoId: solicitud?.TecnicoId || '',
        ClienteNombre: user?.Nombre || 'Cliente',
        Puntuacion: puntuacion,
        Comentario: comentario,
        Fecha: new Date().toISOString().split('T')[0],
      });
      await updateSolicitud(solicitudId, { Calificado: true });
      setSuccess(true);
    } catch {
      alert('Error al enviar la calificación. Intenta de nuevo.');
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-navy-50 flex flex-col items-center justify-center px-6 text-center">
        <div className="w-20 h-20 bg-amber-50 rounded-full flex items-center justify-center mb-5">
          <CheckCircle2 size={40} className="text-amber-500" />
        </div>
        <h2 className="text-2xl font-extrabold text-gray-900">¡Gracias por tu reseña!</h2>
        <p className="text-gray-500 text-sm mt-2 max-w-xs leading-relaxed">
          Tu opinión ayuda a otras familias a elegir técnicos de confianza en Trujillo.
        </p>

        <div className="mt-5 flex justify-center">
          <StarRating value={puntuacion} size={28} />
        </div>
        {comentario && (
          <p className="text-gray-600 text-sm italic mt-3 max-w-xs">"{comentario}"</p>
        )}

        <button
          onClick={() => navigate('/solicitudes')}
          className="mt-8 bg-navy-600 text-white px-8 py-4 rounded-2xl font-bold text-base shadow-lg shadow-navy-600/25"
        >
          Volver a mis servicios
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-navy-50">
      {/* Header */}
      <div className="bg-navy-600 px-4 pt-12 pb-6">
        <button onClick={() => navigate(-1)} className="w-9 h-9 bg-white/20 rounded-full flex items-center justify-center text-white mb-3">
          <ArrowLeft size={18} />
        </button>
        <h1 className="text-white text-xl font-extrabold">Calificar servicio</h1>
        {solicitud && (
          <p className="text-navy-200 text-sm mt-0.5">{solicitud.TecnicoNombre} · {solicitud.TipoAveria}</p>
        )}
      </div>

      <form onSubmit={handleSubmit} className="px-4 py-6 space-y-6">
        {/* Star rating */}
        <div className="bg-white rounded-2xl shadow-sm p-6 text-center">
          <h3 className="font-bold text-gray-800 mb-1">¿Cómo fue el servicio?</h3>
          <p className="text-sm text-gray-500 mb-5">
            Toca las estrellas para calificar
          </p>

          <div className="flex justify-center mb-3">
            <StarRating
              value={puntuacion}
              size={44}
              interactive
              onChange={setPuntuacion}
            />
          </div>

          {puntuacion > 0 && (
            <div className="mt-2">
              <span className={`text-sm font-bold px-3 py-1 rounded-full ${
                puntuacion >= 4 ? 'bg-verified-bg text-verified' :
                puntuacion === 3 ? 'bg-blue-50 text-blue-600' :
                'bg-red-50 text-red-600'
              }`}>
                {LABELS[puntuacion]}
              </span>
            </div>
          )}
        </div>

        {/* Comment */}
        <div className="bg-white rounded-2xl shadow-sm p-4">
          <label className="block font-bold text-gray-800 text-sm mb-1">
            Cuéntanos cómo fue tu experiencia
          </label>
          <p className="text-xs text-gray-400 mb-3">Opcional · Ayuda a otras familias a decidir</p>
          <textarea
            value={comentario}
            onChange={e => setComentario(e.target.value)}
            placeholder="Llegó puntual, fue muy profesional y resolvió el problema rápidamente..."
            rows={4}
            className="w-full px-4 py-3 rounded-xl border border-gray-200 text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-navy-400 resize-none placeholder:text-gray-400"
            maxLength={400}
          />
          <p className="text-right text-xs text-gray-300 mt-1">{comentario.length}/400</p>
        </div>

        {/* Quick tags */}
        <div className="bg-white rounded-2xl shadow-sm p-4">
          <p className="text-sm font-bold text-gray-700 mb-3">Etiquetas rápidas</p>
          <div className="flex flex-wrap gap-2">
            {['Puntual', 'Profesional', 'Rápido', 'Limpio', 'Buen precio', 'Explicó bien'].map(tag => (
              <button
                key={tag}
                type="button"
                onClick={() => setComentario(prev => prev ? `${prev}, ${tag.toLowerCase()}` : tag)}
                className="px-3 py-1.5 rounded-full border border-gray-200 text-xs font-medium text-gray-600 bg-gray-50 hover:bg-navy-50 hover:border-navy-300 hover:text-navy-600 transition-all"
              >
                + {tag}
              </button>
            ))}
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={!puntuacion || submitting}
          className="w-full bg-navy-600 text-white py-4 rounded-2xl font-bold text-base shadow-xl shadow-navy-600/25 flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
        >
          {submitting ? (
            <Loader2 size={20} className="animate-spin" />
          ) : (
            <>
              <Send size={18} strokeWidth={2.5} />
              Enviar calificación
            </>
          )}
        </button>

        {!puntuacion && (
          <p className="text-center text-xs text-gray-400 -mt-2">Selecciona al menos una estrella</p>
        )}
      </form>
    </div>
  );
}
