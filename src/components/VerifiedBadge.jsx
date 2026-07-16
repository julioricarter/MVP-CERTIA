import { ShieldCheck } from 'lucide-react';

export default function VerifiedBadge({ size = 'sm' }) {
  const sizes = {
    sm: 'text-xs px-2 py-0.5 gap-1',
    md: 'text-sm px-3 py-1 gap-1.5',
    lg: 'text-base px-4 py-2 gap-2',
  };
  const iconSizes = { sm: 12, md: 14, lg: 18 };

  return (
    <span
      className={`inline-flex items-center font-semibold rounded-full bg-verified-bg text-verified border border-verified-light ${sizes[size]}`}
    >
      <ShieldCheck size={iconSizes[size]} strokeWidth={2.5} />
      Verificado
    </span>
  );
}
