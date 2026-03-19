import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { DollarSign, Landmark, Package, Percent } from 'lucide-react';

export function KPICards({ kpis }: { kpis: any }) {
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(val);
  };

  const cards = [
    { title: 'Lucro Total', value: formatCurrency(kpis.totalProfit), icon: DollarSign, color: 'text-secondary' },
    { title: 'Capital Girado', value: formatCurrency(kpis.capitalGirado), icon: Landmark, color: 'text-primary' },
    { title: 'Estoque Ativo', value: `${kpis.activeCount} itens`, subtitle: formatCurrency(kpis.activeInvested), icon: Package, color: 'text-primary' },
    { title: 'Margem Média', value: `${kpis.avgMargin.toFixed(1)}%`, icon: Percent, color: kpis.avgMargin >= 10 ? 'text-secondary' : 'text-primary' },
  ];

  return (
    <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((c, i) => (
        <Card key={i} className="bg-surface-container-lowest border-transparent shadow-ambient rounded-xl">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-on-surface-variant font-sans">
              {c.title}
            </CardTitle>
            <c.icon className={cn("w-5 h-5 opacity-70", c.color)} />
          </CardHeader>
          <CardContent>
            <div className={cn("text-3xl font-heading font-bold", c.color)}>
              {c.value}
            </div>
            {c.subtitle && (
              <p className="text-sm text-on-surface-variant mt-1 font-sans">{c.subtitle}</p>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
