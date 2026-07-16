import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Phone, Mail, ArrowRight, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getFamiliaByEmail, getFamiliaByPhone, isMockMode } from '../services/airtable';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('email'); // 'email' | 'phone'
  const [value, setValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!value.trim()) return;
    setLoading(true);
    setError('');

    try {
      let familia;
      if (mode === 'email') {
        familia = await getFamiliaByEmail(value.trim().toLowerCase());
      } else {
        familia = await getFamiliaByPhone(value.trim());
      }

      if (familia) {
        login(familia);
        navigate('/');
      } else if (isMockMode()) {
        // In mock mode, accept any input and create a demo user
        login({
          id: 'demo001',
          Nombre: 'Usuario Demo',
          Email: value,
          Telefono: value,
          Direccion: 'San Andrés I, Trujillo',
        });
        navigate('/');
      } else {
        setError('No encontramos una cuenta con ese dato. Contacta a Certia para registrarte.');
      }
    } catch (err) {
      setError('Error de conexión. Verifica tu internet e intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-navy-600 flex flex-col">
      {/* Header section */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 pt-12 pb-8">
        {/* Logo */}
        <div className="mb-8 text-center">
          <div className="w-20 h-20 bg-white/10 rounded-3xl flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
            <ShieldCheck size={40} className="text-white" strokeWidth={1.5} />
          </div>
          <h1 className="text-4xl font-extrabold text-white tracking-tight">Certia</h1>
          <p className="text-navy-200 mt-1 text-sm font-medium">Trujillo · Técnicos de confianza</p>
        </div>

        {/* Trust headline */}
        <div className="text-center mb-10 max-w-xs">
          <h2 className="text-xl font-bold text-white leading-tight">
            Técnicos de cómputo verificados a domicilio en Trujillo
          </h2>
          <p className="text-navy-200 text-sm mt-2 leading-relaxed">
            Laptops, PCs, redes y software. Identidad verificada, puntualidad garantizada.
          </p>
        </div>

        {/* Login card */}
        <div className="w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl">
          <h3 className="text-lg font-bold text-gray-900 mb-1">Ingresar a tu cuenta</h3>
          <p className="text-sm text-gray-500 mb-5">Accede con tu email o teléfono registrado</p>

          {/* Toggle mode */}
          <div className="flex bg-gray-100 rounded-xl p-1 mb-5">
            <button
              type="button"
              onClick={() => { setMode('email'); setValue(''); setError(''); }}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                mode === 'email' ? 'bg-white text-navy-600 shadow-sm' : 'text-gray-500'
              }`}
            >
              <Mail size={15} />
              Email
            </button>
            <button
              type="button"
              onClick={() => { setMode('phone'); setValue(''); setError(''); }}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                mode === 'phone' ? 'bg-white text-navy-600 shadow-sm' : 'text-gray-500'
              }`}
            >
              <Phone size={15} />
              Teléfono
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                {mode === 'email' ? 'Correo electrónico' : 'Número de celular'}
              </label>
              <input
                type={mode === 'email' ? 'email' : 'tel'}
                value={value}
                onChange={e => { setValue(e.target.value); setError(''); }}
                placeholder={mode === 'email' ? 'tucorreo@gmail.com' : '9XXXXXXXX'}
                className="w-full px-4 py-3.5 rounded-xl border border-gray-200 text-gray-900 text-base focus:outline-none focus:ring-2 focus:ring-navy-400 focus:border-transparent transition placeholder:text-gray-400"
                required
                autoFocus
              />
            </div>

            {error && (
              <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading || !value.trim()}
              className="w-full bg-navy-600 text-white py-4 rounded-xl font-bold text-base flex items-center justify-center gap-2 active:bg-navy-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-navy-600/25"
            >
              {loading ? (
                <Loader2 size={20} className="animate-spin" />
              ) : (
                <>
                  Ingresar
                  <ArrowRight size={18} strokeWidth={2.5} />
                </>
              )}
            </button>
          </form>

          {isMockMode() && (
            <p className="text-center text-xs text-amber-600 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2 mt-4">
              Modo demo activo — usa cualquier dato para ingresar
            </p>
          )}
        </div>
      </div>

      {/* Trust indicators */}
      <div className="px-6 pb-10 flex justify-center gap-6">
        {[
          { label: 'Identidad verificada', icon: '🪪' },
          { label: 'Técnicos certificados', icon: '💻' },
          { label: 'Garantía de trabajo', icon: '🛡️' },
        ].map(item => (
          <div key={item.label} className="flex flex-col items-center gap-1 text-center">
            <span className="text-2xl">{item.icon}</span>
            <span className="text-[10px] text-navy-200 font-medium leading-tight max-w-[60px]">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
