'use client';

import { useDashboardData } from '@/hooks/useDashboardData';
import { Smartphone, Laptop, Tablet, Bell, TrendingUp, Wallet, Package, BarChart2, Receipt } from 'lucide-react';
import Link from 'next/link';

const formatCurrency = (val: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

function getAgingStatus(days: number): { label: string; className: string } {
  if (days >= 30) return { label: 'Crítico', className: 'bg-[#ffdadb]/30 text-[#590016]' };
  if (days >= 15) return { label: 'Atenção', className: 'bg-amber-100 text-amber-700' };
  return { label: 'Saudável', className: 'bg-[#6cf8bb]/20 text-[#006c49]' };
}

function getDeviceIcon(categoria: string) {
  if (categoria === 'notebook') return <Laptop className="w-5 h-5 text-[#8590a6]" />;
  if (categoria === 'tablet') return <Tablet className="w-5 h-5 text-[#8590a6]" />;
  return <Smartphone className="w-5 h-5 text-[#8590a6]" />;
}

export default function DashboardPage() {
  const { mounted, data } = useDashboardData();

  if (!mounted) {
    return <div className="animate-pulse space-y-6 flex-1 h-full w-full bg-surface p-6" />;
  }

  const maxProfit = data.topFlips.length > 0 ? Math.max(...data.topFlips.map(f => f.value)) : 1;

  // Lag percentage for the donut gauge (avg % across items)
  const avgLag = data.lagData.length > 0
    ? data.lagData.reduce((acc, d) => acc + d.defasagem, 0) / data.lagData.length
    : 0;
  const lagPct = Math.max(0, Math.min(100, avgLag));
  // SVG circle: circumference = 2 * PI * 70 ≈ 440
  const circumference = 440;
  const dashOffset = circumference - (circumference * lagPct) / 100;

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500 pb-24 lg:pb-8 pt-20 lg:pt-6">
      
      {/* ── Header Actions ── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black font-heading text-primary tracking-tighter">Dashboard</h1>
          <p className="text-on-surface-variant text-sm">Visão geral do seu negócio de eletrônicos</p>
        </div>
        <Link href="/venda">
          <button className="flex items-center justify-center gap-2 bg-primary text-white px-6 py-4 rounded-2xl font-bold shadow-lg shadow-primary/10 hover:scale-[1.02] active:scale-95 transition-all w-full md:w-auto">
            <Receipt className="w-5 h-5" />
            Registrar Venda
          </button>
        </Link>
      </div>

      {/* ── Bento KPI Grid ── */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

        {/* Total Profit */}
        <div className="bg-surface-container-lowest p-6 rounded-xl shadow-sm border border-[#c5c6cd]/30 flex flex-col justify-between min-h-[160px]">
          <div>
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs font-sans font-semibold text-on-surface-variant uppercase tracking-widest">Lucro Total</span>
              <span className="text-[#006c49] bg-[#6cf8bb]/20 px-2 py-1 rounded-lg text-[10px] font-bold">
                {data.kpis.totalProfit >= 0 ? '+' : ''}{data.kpis.avgMargin.toFixed(1)}%
              </span>
            </div>
            <h3 className="font-heading text-3xl font-extrabold text-[#006c49]">{formatCurrency(data.kpis.totalProfit)}</h3>
          </div>
          <div className="h-1 bg-surface-container-low rounded-full overflow-hidden mt-4">
            <div className="h-full bg-[#006c49] w-3/4 rounded-full" />
          </div>
        </div>

        {/* Capital Investido */}
        <div className="bg-surface-container-lowest p-6 rounded-xl shadow-sm border border-[#c5c6cd]/30 flex flex-col justify-between min-h-[160px]">
          <div>
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs font-sans font-semibold text-on-surface-variant uppercase tracking-widest">Capital Investido</span>
              <Wallet className="w-4 h-4 text-on-surface-variant" />
            </div>
            <h3 className="font-heading text-3xl font-extrabold text-primary">{formatCurrency(data.kpis.capitalGirado)}</h3>
          </div>
          <p className="text-xs text-on-surface-variant mt-4">
            Distribuído em {data.kpis.activeCount} unidades ativas
          </p>
        </div>

        {/* Em Estoque */}
        <div className="bg-surface-container-lowest p-6 rounded-xl shadow-sm border border-[#c5c6cd]/30 flex flex-col justify-between min-h-[160px]">
          <div>
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs font-sans font-semibold text-on-surface-variant uppercase tracking-widest">No Estoque</span>
              <Package className="w-4 h-4 text-on-surface-variant" />
            </div>
            <h3 className="font-heading text-3xl font-extrabold text-primary">{data.kpis.activeCount} Itens</h3>
          </div>
          <div className="flex gap-1 mt-4">
            <div className="h-1 flex-1 bg-[#006c49] rounded-full" />
            <div className="h-1 flex-1 bg-[#006c49] rounded-full" />
            <div className="h-1 flex-1 bg-[#4edea3] rounded-full" />
            <div className="h-1 flex-1 bg-surface-container-low rounded-full" />
          </div>
        </div>

        {/* Margem Média */}
        <div className="bg-surface-container-lowest p-6 rounded-xl shadow-sm border border-[#c5c6cd]/30 flex flex-col justify-between min-h-[160px]">
          <div>
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs font-sans font-semibold text-on-surface-variant uppercase tracking-widest">Margem Média</span>
              <span className="text-[#590016] bg-[#ffdadb]/30 px-2 py-1 rounded-lg text-[10px] font-bold">
                Meta 30%
              </span>
            </div>
            <h3 className="font-heading text-3xl font-extrabold text-primary">{data.kpis.avgMargin.toFixed(1)}%</h3>
          </div>
          <p className="text-xs text-on-surface-variant mt-4">Meta de 30% para o trimestre</p>
        </div>
      </section>

      {/* ── Middle Section: Top Flips + Lag Gauge ── */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Top 5 Flips Horizontal Bar Chart */}
        <div className="lg:col-span-2 bg-surface-container-lowest p-8 rounded-xl shadow-sm border border-[#c5c6cd]/30">
          <div className="flex justify-between items-end mb-8">
            <div>
              <h4 className="font-heading font-bold text-lg">Top 5 Flips</h4>
              <p className="text-sm text-on-surface-variant">Itens com maior retorno de lucro</p>
            </div>
            <TrendingUp className="w-5 h-5 text-on-surface-variant" />
          </div>

          {data.topFlips.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 text-on-surface-variant text-sm gap-2">
              <BarChart2 className="w-8 h-8 opacity-30" />
              <span>Nenhuma análise salva ainda.</span>
            </div>
          ) : (
            <div className="space-y-6">
              {data.topFlips.map((flip, i) => {
                const opacities = ['', '/80', '/60', '/40', '/20'];
                const widthPct = Math.max(10, (flip.value / maxProfit) * 100);
                return (
                  <div key={flip.name} className="space-y-2">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="truncate max-w-[60%]">{flip.name}</span>
                      <span className="font-bold">{formatCurrency(flip.value)} Lucro</span>
                    </div>
                    <div className="w-full h-8 bg-surface-container-low rounded-lg overflow-hidden">
                      <div
                        className={`h-full bg-primary${opacities[i]} rounded-r-lg transition-all duration-700`}
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Market Price Lag — Dark Card with SVG Donut */}
        <div className="bg-primary text-white p-8 rounded-xl shadow-xl flex flex-col relative overflow-hidden">
          <div className="relative z-10">
            <h4 className="font-heading font-bold text-lg text-[#d8e3fb]">Defasagem de Preço</h4>
            <p className="text-sm text-[#8590a6] mb-8">Desvio médio do preço de mercado</p>

            <div className="flex flex-col items-center justify-center py-2">
              <div className="relative w-40 h-40 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 160 160">
                  <circle
                    className="text-white/10"
                    cx="80" cy="80" r="70"
                    fill="transparent"
                    stroke="currentColor"
                    strokeWidth="8"
                  />
                  <circle
                    cx="80" cy="80" r="70"
                    fill="transparent"
                    stroke="#006c49"
                    strokeWidth="12"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-4xl font-black font-heading tracking-tighter">{lagPct.toFixed(0)}%</span>
                  <span className="text-[10px] font-sans uppercase tracking-widest text-[#8590a6]">
                    {lagPct >= 30 ? 'Lag Crítico' : lagPct >= 10 ? 'Moderado' : 'Ótimo'}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-8 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-[#006c49]" />
                <span className="text-xs text-[#8590a6]">
                  {data.lagData.length > 0
                    ? 'Seus preços estão otimizados para velocidade'
                    : 'Adicione itens ao estoque para ver a defasagem'}
                </span>
              </div>
              {data.lagData.length > 0 && (
                <Link href="/estoque">
                  <button className="w-full py-3 bg-[#006c49] text-white font-bold rounded-xl text-sm shadow-lg hover:scale-[0.98] transition-all">
                    Ver Estoque Completo
                  </button>
                </Link>
              )}
            </div>
          </div>
          {/* Abstract texture */}
          <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-white/5 rounded-full blur-3xl" />
        </div>
      </section>

      {/* ── Stock Aging Monitor Table ── */}
      <section className="bg-surface-container-lowest rounded-xl shadow-sm border border-[#c5c6cd]/30 overflow-hidden">
        <div className="p-8 border-b border-surface-container">
          <div className="flex justify-between items-center">
            <div>
              <h4 className="font-heading font-bold text-lg">Monitor de Aging</h4>
              <p className="text-sm text-on-surface-variant">Ação necessária para itens parados há mais de 30 dias</p>
            </div>
            <Link href="/estoque">
              <button className="text-sm font-bold text-[#006c49] hover:underline underline-offset-4 px-4 py-2">
                Ver Estoque Completo
              </button>
            </Link>
          </div>
        </div>

        {data.agingItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40 text-on-surface-variant text-sm gap-2">
            <Package className="w-8 h-8 opacity-30" />
            <span>Nenhum item no estoque ainda.</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="text-xs font-sans uppercase tracking-widest text-on-surface-variant bg-surface-container-low/50">
                  <th className="px-8 py-4 font-semibold">Produto</th>
                  <th className="px-8 py-4 font-semibold">Dias Parado</th>
                  <th className="px-8 py-4 font-semibold">Custo Base</th>
                  <th className="px-8 py-4 font-semibold text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container">
                {data.agingItems.map((item) => {
                  const status = getAgingStatus(item.days);
                  return (
                    <tr key={item.id} className="hover:bg-surface-container-low transition-colors">
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-surface-container-low rounded-lg flex items-center justify-center">
                            {getDeviceIcon(item.categoria)}
                          </div>
                          <div>
                            <p className="font-bold text-sm">{item.nome}</p>
                            <p className="text-xs text-on-surface-variant">{item.categoria}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-5 text-sm font-medium">{item.days} Dias</td>
                      <td className="px-8 py-5 text-sm">{formatCurrency(item.compra + item.extras)}</td>
                      <td className="px-8 py-5 text-right">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${status.className}`}>
                          {status.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
