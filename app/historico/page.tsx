'use client';

import { useState, useRef, useEffect } from 'react';
import { useStore } from '@/lib/store';
import { DownloadCloud, UploadCloud, Search, Filter, ArrowUpDown, Trash2, ChevronLeft, ChevronRight, Smartphone, Laptop, Tablet, Headphones, Package, History } from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';

const formatCurrency = (val: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(val);

function VerdictBadge({ verdict }: { verdict: string }) {
  switch (verdict) {
    case 'excelente':
      return <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#6cf8bb] text-[#002113]">Excelente 🚀</span>;
    case 'bom':
      return <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#6cf8bb]/50 text-[#006c49]">Bom ✅</span>;
    case 'limite':
      return <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-700">Abaixo da Meta ⚠️</span>;
    case 'insuficiente':
      return <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#ffdadb] text-[#590016]">Insuficiente 🚫</span>;
    case 'prejuizo':
      return <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#ba1a1a] text-white">Prejuízo 💀</span>;
    default:
      return <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-surface-container text-on-surface-variant">{verdict}</span>;
  }
}

function DeviceIcon({ nome }: { nome: string }) {
  const n = nome.toLowerCase();
  if (n.includes('macbook') || n.includes('notebook') || n.includes('laptop')) return <Laptop className="w-5 h-5 text-[#8590a6]" />;
  if (n.includes('ipad') || n.includes('tablet')) return <Tablet className="w-5 h-5 text-[#8590a6]" />;
  if (n.includes('airpods') || n.includes('fone') || n.includes('headphone')) return <Headphones className="w-5 h-5 text-[#8590a6]" />;
  return <Smartphone className="w-5 h-5 text-[#8590a6]" />;
}

const PAGE_SIZE = 10;

export default function HistoricoPage() {
  const { flips, inventory, removeFlip, clearFlips, clearInventory, importData } = useStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [mounted, setMounted] = useState(false);
  const [search, setSearch] = useState('');
  const [sortConfig, setSortConfig] = useState<{ key: 'data' | 'lucro' | 'margem'; direction: 'asc' | 'desc' }>({ key: 'data', direction: 'desc' });
  const [page, setPage] = useState(1);

  useEffect(() => { setMounted(true); }, []);

  if (!mounted) return <div className="animate-pulse flex-1 min-h-screen bg-surface" />;

  const requestSort = (key: 'data' | 'lucro' | 'margem') => {
    setSortConfig(prev => ({ key, direction: prev.key === key && prev.direction === 'desc' ? 'asc' : 'desc' }));
    setPage(1);
  };

  const filtered = flips
    .filter(f => f.nome.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (sortConfig.key === 'data') {
        const diff = new Date(a.data).getTime() - new Date(b.data).getTime();
        return sortConfig.direction === 'asc' ? diff : -diff;
      }
      const diff = a[sortConfig.key] - b[sortConfig.key];
      return sortConfig.direction === 'asc' ? diff : -diff;
    });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleExport = () => {
    const dataStr = JSON.stringify({ flips, inventory }, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `flipcalc_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (confirm('Importar backup irá SOBRESCREVER todos os dados atuais. Continuar?')) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const parsed = JSON.parse(ev.target?.result as string);
          if (parsed && Array.isArray(parsed.flips)) { importData(parsed); alert('Backup restaurado!'); }
          else alert('Arquivo JSON inválido.');
        } catch { alert('Erro ao ler o arquivo.'); }
      };
      reader.readAsText(file);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleWipe = () => {
    if (confirm('Apagar TODOS os dados (Calculadora e Estoque)? Essa ação é irreversível.')) {
      if (confirm('Último aviso: CLIQUE OK PARA APAGAR TUDO AGORA.')) {
        clearFlips(); clearInventory(); alert('Dados removidos.');
      }
    }
  };

  const SortIcon = ({ col }: { col: 'data' | 'lucro' | 'margem' }) => (
    <ArrowUpDown className={cn('w-3 h-3 ml-1 inline-block', sortConfig.key === col ? 'text-primary' : 'text-on-surface-variant/40')} />
  );

  return (
    <div className="min-h-screen pb-24 lg:pb-8 animate-in fade-in duration-500">

      {/* ── Page Header ── */}
      <div className="pt-20 lg:pt-12 px-6 lg:px-12 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <h2 className="font-heading font-extrabold text-3xl text-primary tracking-tight">Histórico de Análises</h2>
            <p className="text-on-surface-variant mt-2 max-w-lg text-sm">
              Acompanhe e gerencie suas avaliações de eletrônicos. Insights para maximizar seu giro de estoque.
            </p>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <input type="file" ref={fileInputRef} accept=".json" onChange={handleImport} className="hidden" />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 px-4 py-2.5 bg-surface-container-high text-on-surface font-semibold rounded-xl hover:bg-surface-container-highest transition-colors text-sm"
            >
              <UploadCloud className="w-4 h-4" /> Importar
            </button>
            <button
              onClick={handleExport}
              className="flex items-center gap-2 px-4 py-2.5 bg-surface-container-high text-on-surface font-semibold rounded-xl hover:bg-surface-container-highest transition-colors text-sm"
            >
              <DownloadCloud className="w-4 h-4" /> Exportar JSON
            </button>
            <Link href="/calc">
              <button className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-primary to-[#1e293b] text-white font-bold rounded-xl shadow-lg hover:opacity-90 active:scale-95 transition-all text-sm">
                + Nova Análise
              </button>
            </Link>
          </div>
        </div>

        {/* ── Search + Filter Bar ── */}
        <div className="mb-6 flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant w-4 h-4" />
            <input
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
              className="w-full pl-12 pr-4 py-3 bg-surface-container-lowest border-none rounded-xl shadow-sm focus:ring-2 focus:ring-primary/10 outline-none text-sm transition-all"
              placeholder="Buscar por produto..."
              type="text"
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => requestSort('data')}
              className="px-4 py-3 bg-surface-container-lowest text-on-surface-variant rounded-xl shadow-sm flex items-center gap-2 hover:bg-surface-container-low transition-colors text-sm font-medium"
            >
              <Filter className="w-4 h-4" /> Filtrar
            </button>
            <button
              onClick={() => requestSort('data')}
              className="px-4 py-3 bg-surface-container-lowest text-on-surface-variant rounded-xl shadow-sm flex items-center gap-2 hover:bg-surface-container-low transition-colors text-sm font-medium"
            >
              <ArrowUpDown className="w-4 h-4" /> {sortConfig.direction === 'desc' ? 'Mais Recente' : 'Mais Antigo'}
            </button>
          </div>
        </div>

        {/* ── Table or Empty State ── */}
        {flips.length === 0 ? (
          <div className="mt-12 bg-surface-container-lowest rounded-3xl border-2 border-dashed border-[#c5c6cd]/40 p-20 flex flex-col items-center text-center">
            <div className="w-20 h-20 bg-surface-container-low rounded-full flex items-center justify-center mb-6">
              <History className="w-10 h-10 text-on-surface-variant/30" />
            </div>
            <h3 className="font-heading font-bold text-2xl text-primary mb-2">Nenhum histórico encontrado</h3>
            <p className="text-on-surface-variant max-w-sm mb-8 text-sm">
              Você ainda não salvou nenhuma análise. Comece uma nova análise para ver seu histórico de lucros aqui.
            </p>
            <Link href="/calc">
              <button className="px-8 py-3 bg-gradient-to-r from-primary to-[#1e293b] text-white font-bold rounded-2xl shadow-xl hover:scale-105 active:scale-95 transition-all">
                Iniciar Nova Análise
              </button>
            </Link>
          </div>
        ) : (
          <div className="bg-surface-container-lowest rounded-2xl shadow-sm overflow-hidden border border-[#c5c6cd]/30">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-container-low/50">
                    <th className="px-6 py-4 text-xs font-sans uppercase tracking-widest text-on-surface-variant">
                      <button onClick={() => requestSort('data')} className="flex items-center hover:text-primary transition-colors">
                        Data <SortIcon col="data" />
                      </button>
                    </th>
                    <th className="px-6 py-4 text-xs font-sans uppercase tracking-widest text-on-surface-variant">Produto</th>
                    <th className="px-6 py-4 text-xs font-sans uppercase tracking-widest text-on-surface-variant text-right">Custo</th>
                    <th className="px-6 py-4 text-xs font-sans uppercase tracking-widest text-on-surface-variant text-right">Média Mercado</th>
                    <th className="px-6 py-4 text-xs font-sans uppercase tracking-widest text-on-surface-variant text-right">
                      <button onClick={() => requestSort('lucro')} className="flex items-center ml-auto hover:text-primary transition-colors">
                        Lucro Est. <SortIcon col="lucro" />
                      </button>
                    </th>
                    <th className="px-6 py-4 text-xs font-sans uppercase tracking-widest text-on-surface-variant text-right">
                      <button onClick={() => requestSort('margem')} className="flex items-center ml-auto hover:text-primary transition-colors">
                        Margem <SortIcon col="margem" />
                      </button>
                    </th>
                    <th className="px-6 py-4 text-xs font-sans uppercase tracking-widest text-on-surface-variant text-center">Veredicto</th>
                    <th className="px-6 py-4" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-container">
                  {paginated.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-6 py-16 text-center text-on-surface-variant text-sm">
                        Nenhum resultado para &ldquo;{search}&rdquo;
                      </td>
                    </tr>
                  ) : (
                    paginated.map(flip => (
                      <tr key={flip.id} className="group hover:bg-surface-container-low transition-colors">
                        <td className="px-6 py-5 text-sm text-on-surface-variant whitespace-nowrap">
                          {flip.data.split('-').reverse().join('/')}
                        </td>
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-surface-container flex items-center justify-center flex-shrink-0">
                              <DeviceIcon nome={flip.nome} />
                            </div>
                            <div>
                              <p className="font-bold text-sm text-primary">{flip.nome}</p>
                              <p className="text-xs text-on-surface-variant">{formatCurrency(flip.custo)} custo total</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-5 text-sm font-semibold text-right text-on-surface-variant">{formatCurrency(flip.custo)}</td>
                        <td className="px-6 py-5 text-sm font-semibold text-right">{formatCurrency(flip.mediaOlx)}</td>
                        <td className={cn('px-6 py-5 text-sm font-bold text-right', flip.lucro >= 0 ? 'text-[#006c49]' : 'text-[#ba1a1a]')}>
                          {flip.lucro >= 0 ? '+' : ''}{formatCurrency(flip.lucro)}
                        </td>
                        <td className={cn('px-6 py-5 text-sm font-bold text-right', flip.margem >= 0 ? 'text-[#006c49]' : 'text-[#ba1a1a]')}>
                          {flip.margem >= 0 ? '+' : ''}{flip.margem.toFixed(1)}%
                        </td>
                        <td className="px-6 py-5 text-center">
                          <VerdictBadge verdict={flip.veredicto} />
                        </td>
                        <td className="px-6 py-5 text-right">
                          <button
                            onClick={() => removeFlip(flip.id)}
                            className="p-2 text-on-surface-variant hover:text-[#ba1a1a] transition-colors opacity-0 group-hover:opacity-100"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* ── Pagination Footer ── */}
            <div className="px-6 py-4 flex items-center justify-between border-t border-surface-container">
              <p className="text-xs text-on-surface-variant font-medium">
                {filtered.length === 0 ? 'Sem resultados' : `Mostrando ${Math.min((page - 1) * PAGE_SIZE + 1, filtered.length)}–${Math.min(page * PAGE_SIZE, filtered.length)} de ${filtered.length} análises`}
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="p-2 rounded-lg hover:bg-surface-container transition-colors disabled:opacity-30"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).slice(Math.max(0, page - 3), page + 2).map(p => (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={cn('px-3 py-1 rounded-lg text-xs font-bold transition-colors', p === page ? 'bg-primary text-white' : 'hover:bg-surface-container')}
                  >
                    {p}
                  </button>
                ))}
                <button
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="p-2 rounded-lg hover:bg-surface-container transition-colors disabled:opacity-30"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Danger zone */}
        {flips.length > 0 && (
          <div className="mt-8 text-right">
            <button onClick={handleWipe} className="text-xs text-on-surface-variant/50 hover:text-[#ba1a1a] transition-colors underline underline-offset-4">
              Limpar todos os dados
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
