import BottomNav from './BottomNav';

export default function Layout({ children, className = '' }) {
  return (
    <div className="h-full flex flex-col bg-navy-50">
      <main className={`flex-1 overflow-y-auto ${className}`}>
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
