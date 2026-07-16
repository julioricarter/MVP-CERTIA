import { CheckCircle2, Clock, Truck, Wrench } from 'lucide-react';

const STEPS = [
  { key: 'Solicitado', label: 'Solicitado',  Icon: Clock },
  { key: 'Confirmado', label: 'Confirmado',  Icon: CheckCircle2 },
  { key: 'En camino',  label: 'En camino',   Icon: Truck },
  { key: 'Completado', label: 'Completado',  Icon: Wrench },
];

const STEP_COLORS = {
  Solicitado:  '#f59e0b',
  Confirmado:  '#3b82f6',
  'En camino': '#f97316',
  Completado:  '#16a34a',
};

export default function StatusProgress({ estado }) {
  const currentIdx = STEPS.findIndex(s => s.key === estado);
  const color = STEP_COLORS[estado] || '#1e3a5f';
  const progressPct = currentIdx >= 0 ? (currentIdx / (STEPS.length - 1)) * 100 : 0;

  return (
    <div className="w-full pt-1">
      <div className="relative flex items-start justify-between">
        {/* Track */}
        <div className="absolute left-4 right-4 top-4 h-0.5 bg-gray-100 z-0" />
        {/* Fill */}
        <div
          className="absolute left-4 top-4 h-0.5 z-0 transition-all duration-500"
          style={{ width: `calc(${progressPct}% - 32px * ${progressPct / 100})`, backgroundColor: color }}
        />

        {STEPS.map((step, idx) => {
          const done = idx <= currentIdx;
          const active = idx === currentIdx;
          const { Icon } = step;
          return (
            <div key={step.key} className="flex flex-col items-center z-10 gap-1.5">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300"
                style={{
                  backgroundColor: done ? (active ? color : '#9ca3af') : '#e5e7eb',
                  transform: active ? 'scale(1.15)' : 'scale(1)',
                  boxShadow: active ? `0 0 0 3px ${color}30` : 'none',
                }}
              >
                <Icon size={14} color={done ? '#fff' : '#9ca3af'} strokeWidth={2.5} />
              </div>
              <span
                className="text-[10px] font-semibold text-center leading-tight"
                style={{ width: 52, color: done ? '#374151' : '#9ca3af' }}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
