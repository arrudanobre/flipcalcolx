'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Calculator, PackageSearch, Clock, Receipt } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Sidebar() {
  const pathname = usePathname();

  const routes = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/venda', label: 'Vendas', icon: Receipt },
    { href: '/calc', label: 'Calculadora', icon: Calculator },
    { href: '/estoque', label: 'Estoque', icon: PackageSearch },
    { href: '/historico', label: 'Histórico', icon: Clock },
  ];

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 h-screen fixed top-0 left-0 bg-surface-container-low border-r border-transparent z-40 p-6">
        <div className="mb-10 pl-2">
          <h1 className="font-heading font-extrabold text-2xl text-primary tracking-tight">
            FlipCalc
          </h1>
        </div>
        
        <nav className="flex-1 space-y-2">
          {routes.map((route) => {
            const active = pathname.startsWith(route.href);
            return (
              <Link 
                key={route.href} 
                href={route.href}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-sm font-medium",
                  active 
                    ? "bg-surface-container-lowest text-primary shadow-ambient" 
                    : "text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
                )}
              >
                <route.icon className={cn("w-5 h-5", active ? "text-secondary" : "opacity-70")} />
                {route.label}
              </Link>
            )
          })}
        </nav>
      </aside>

      {/* Mobile Bottom Bar - Glassmorphism */}
      <nav className="md:hidden fixed bottom-0 w-full h-[72px] bg-surface/80 backdrop-blur-[12px] z-50 flex items-center justify-around px-2 pb-safe border-t border-white/20 shadow-[0_-10px_40px_rgba(25,28,30,0.05)]">
        {routes.map((route) => {
          const active = pathname.startsWith(route.href);
          return (
            <Link 
              key={route.href} 
              href={route.href}
              className={cn(
                "flex flex-col items-center justify-center w-full h-full gap-1 transition-colors duration-200",
                active ? "text-primary" : "text-on-surface-variant"
              )}
            >
              <div className={cn(
                "p-1.5 rounded-xl transition-all",
                active && "bg-primary-container/10 text-secondary"
              )}>
                <route.icon className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-medium leading-none">{route.label}</span>
            </Link>
          )
        })}
      </nav>
    </>
  );
}
