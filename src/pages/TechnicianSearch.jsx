import { useState, useEffect, useCallback } from 'react';
import { Search, X, ShieldCheck } from 'lucide-react';
import Layout from '../components/Layout';
import TechnicianCard from '../components/TechnicianCard';
import { getTechnicians } from '../services/airtable';
import { useAuth } from '../context/AuthContext';

const ESPECIALIDADES = ['Laptops', 'PCs y Ensamblado', 'Redes y WiFi', 'Software y Formateo'];

export default function TechnicianSearch() {
  const { user } = useAuth();
  const [technicians, setTechnicians] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [filterEsp, setFilterEsp] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getTechnicians({ especialidad: filterEsp });
      setTechnicians(data);
    } catch (err) {
      setError('No se pudieron cargar los técnicos. Intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  }, [filterEsp]);

  useEffect(() => { load(); }, [load]);

  const filtered = technicians.filter(t =>
    !search || t.Nombre?.toLowerCase().includes(search.toLowerCase())
  );

  const hasFilters = !!filterEsp;

  return (
    <Layout>
      <div className="safe-bottom">
        {/* Header */}
        <div className="bg-navy-600 px-4 pt-12 pb-6">
          <div className="flex items-center justify-between mb-1">
            <div>
              <p className="text-navy-200 text-sm font-medium">Hola, {user?.Nombre?.split(' ')[0] || 'Bienvenido'} 👋</p>
              <h1 className="text-white text-2xl font-extrabold tracking-tight">Técnicos de cómputo verificados</h1>
            </div>
            <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
              <ShieldCheck size={20} className="text-verified" />
            </div>
          </div>

          {/* Search bar */}
          <div className="relative mt-4">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Buscar técnico por nombre..."
              className="w-full pl-9 pr-4 py-3 bg-white rounded-xl text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-navy-400"
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                <X size={16} />
              </button>
            )}
          </div>
        </div>

        {/* Filters */}
        <div className="px-4 py-3 bg-white border-b border-gray-100 sticky top-0 z-10">
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {/* Especialidad chips */}
            <button
              onClick={() => setFilterEsp('')}
              className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                !filterEsp
                  ? 'bg-navy-600 text-white border-navy-600'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-navy-400'
              }`}
            >
              Todos
            </button>
            {ESPECIALIDADES.map(esp => (
              <button
                key={esp}
                onClick={() => setFilterEsp(filterEsp === esp ? '' : esp)}
                className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                  filterEsp === esp
                    ? 'bg-navy-600 text-white border-navy-600'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-navy-400'
                }`}
              >
                {{'Laptops':'💻','PCs y Ensamblado':'🖥️','Redes y WiFi':'📡','Software y Formateo':'🛠️'}[esp] || '💻'} {esp}
              </button>
            ))}
          </div>

          {hasFilters && (
            <div className="flex gap-2 mt-2">
              <button
                onClick={() => setFilterEsp('')}
                className="flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold border border-red-200 text-red-500 bg-red-50 flex items-center gap-1"
              >
                <X size={10} /> Limpiar
              </button>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="px-4 py-4">
          {/* Result count */}
          {!loading && !error && (
            <p className="text-xs text-gray-500 mb-3 font-medium">
              {filtered.length} {filtered.length === 1 ? 'técnico encontrado' : 'técnicos encontrados'}
              {filterEsp && ' con este filtro'}
            </p>
          )}

          {/* Loading skeleton */}
          {loading && (
            <div className="space-y-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="bg-white rounded-2xl p-4 flex gap-4 animate-pulse">
                  <div className="w-16 h-16 bg-gray-200 rounded-xl flex-shrink-0" />
                  <div className="flex-1 space-y-2.5">
                    <div className="h-4 bg-gray-200 rounded w-2/3" />
                    <div className="h-3 bg-gray-200 rounded w-1/3" />
                    <div className="h-3 bg-gray-200 rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="text-center py-10">
              <p className="text-gray-500 text-sm mb-3">{error}</p>
              <button onClick={load} className="text-navy-600 font-semibold text-sm border border-navy-200 px-4 py-2 rounded-xl">
                Reintentar
              </button>
            </div>
          )}

          {/* Empty state */}
          {!loading && !error && filtered.length === 0 && (
            <div className="text-center py-12">
              <span className="text-5xl mb-3 block">🔍</span>
              <p className="text-gray-600 font-semibold">No se encontraron técnicos</p>
              <p className="text-gray-400 text-sm mt-1">Intenta con otros filtros</p>
            </div>
          )}

          {/* List */}
          {!loading && !error && (
            <div className="space-y-3">
              {filtered.map(tech => (
                <TechnicianCard key={tech.id} technician={tech} />
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
