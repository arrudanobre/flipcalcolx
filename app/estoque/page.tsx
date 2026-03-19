'use client';

import { useState, useEffect, Suspense } from 'react';
import { useStore, InventoryItem } from '@/lib/store';
import { ItemModal } from '@/components/Estoque/ItemModal';
import { useSearchParams, useRouter } from 'next/navigation';
import { differenceInDays, parseISO } from 'date-fns';
import { Search, Plus, Package, Receipt } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

const formatCurrency = (val: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

type FilterStatus = 'todos' | 'estoque' | 'vendido' | 'reservado';

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    estoque: 'bg-[#6cf8bb]/20 text-[#006c49]',
    vendido: 'bg-[#1e293b]/10 text-[#091426]',
    reservado: 'bg-[#ffdadb]/20 text-[#590016]',
  };
  const labels: Record<string, string> = {
    estoque: 'Disponível',
    vendido: 'Vendido',
    reservado: 'Reservado',
  };
  return (
    <span className={cn('text-[10px] font-bold px-2 py-1 rounded-lg backdrop-blur-md uppercase tracking-wider', map[status] || 'bg-surface-container text-on-surface-variant')}>
      {labels[status] || status}
    </span>
  );
}

function InventoryCardView({ item, onClick }: { item: InventoryItem; onClick: () => void }) {
  const days = differenceInDays(new Date(), parseISO(item.dataCompra));
  const lucroEst = (item.precoVenda || item.mediaOlx || 0) - (item.compra + item.extras);

  return (
    <div
      className="group bg-surface-container-lowest rounded-3xl p-4 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col cursor-pointer"
      onClick={onClick}
    >
      {/* Image Area */}
      <div className={cn('relative aspect-square mb-4 rounded-2xl overflow-hidden bg-surface-container', item.status === 'vendido' && 'opacity-80')}>
        {item.photos?.[0] ? (
          <img src={item.photos[0]} alt={item.nome} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Package className="w-16 h-16 text-on-surface-variant/20" />
          </div>
        )}
        <div className="absolute top-3 left-3">
          <StatusBadge status={item.status} />
        </div>
      </div>

      {/* Info Area */}
      <div className="flex-1">
        <h3 className="font-heading font-bold text-lg text-primary mb-1 truncate">{item.nome}</h3>
        <div className="flex items-center gap-2 mb-4">
          <span className="text-[10px] font-sans font-semibold text-on-surface-variant/60 uppercase">{item.categoria}</span>
          <span className="w-1 h-1 bg-[#c5c6cd]/60 rounded-full" />
          <span className="text-[10px] font-sans font-semibold text-on-surface-variant/60 uppercase">
            {formatCurrency(item.compra + item.extras)}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-surface-container-low">
          <div>
            <p className="text-[10px] text-on-surface-variant uppercase font-bold tracking-tighter">Dias parado</p>
            <p className="text-xl font-heading font-extrabold text-primary">
              {days} <span className="text-xs font-medium text-on-surface-variant">{days === 1 ? 'dia' : 'dias'}</span>
            </p>
          </div>
          <div>
            <p className="text-[10px] text-on-surface-variant uppercase font-bold tracking-tighter">Lucro Est.</p>
            <p className={cn('text-xl font-heading font-extrabold', lucroEst >= 0 ? 'text-[#006c49]' : 'text-[#ba1a1a]')}>
              {lucroEst >= 0 ? '+' : ''}{formatCurrency(lucroEst)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function EstoqueContent() {
  const { inventory, addInventoryItem, updateInventoryItem, removeInventoryItem } = useStore();
  const searchParams = useSearchParams();
  const router = useRouter();

  const [mounted, setMounted] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | undefined>(undefined);
  const [prefillData, setPrefillData] = useState<any>(undefined);
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('todos');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'novo' | 'antigo' | 'lucro'>('novo');
  const [filterCat, setFilterCat] = useState('todos');

  useEffect(() => {
    setMounted(true);
    // Read params ONCE at mount — before router.replace clears them
    const shouldOpen = searchParams.get('autoOpen') === 'true' || searchParams.get('add') === 'true';
    if (shouldOpen) {
      const nome = searchParams.get('nome') || '';
      const compra = Number(searchParams.get('compra')) || 0;
      const extras = Number(searchParams.get('extras')) || 0;
      const mediaOlx = Number(searchParams.get('mediaOlx')) || 0;
      setPrefillData({
        nome, compra, extras, mediaOlx,
        precoVenda: mediaOlx,
        categoria: 'celular',
        status: 'estoque',
        dataCompra: new Date().toISOString().split('T')[0],
        photos: [],
        obs: '',
        soldDate: null,
        precoReal: 0,
      });
      setEditingItem(undefined);
      setModalOpen(true);
      // Clean the URL after state is committed, so refresh won't reopen the modal
      router.replace('/estoque', { scroll: false });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // intentionally mount-only: searchParams is read once at navigation time

  const handleSave = (item: any) => {
    if (item.id) updateInventoryItem(item.id, item);
    else addInventoryItem(item as Omit<InventoryItem, 'id'>);
  };

  const openNew = () => { setPrefillData(undefined); setEditingItem(undefined); setModalOpen(true); };

  if (!mounted) return <div className="animate-pulse flex-1 min-h-full bg-surface" />;

  // Filters
  let filtered = inventory
    .filter(i => filterStatus === 'todos' || i.status === filterStatus)
    .filter(i => filterCat === 'todos' || i.categoria === filterCat)
    .filter(i => i.nome.toLowerCase().includes(search.toLowerCase()));

  if (sortBy === 'antigo') filtered = [...filtered].sort((a, b) => a.dataCompra.localeCompare(b.dataCompra));
  else if (sortBy === 'novo') filtered = [...filtered].sort((a, b) => b.dataCompra.localeCompare(a.dataCompra));
  else filtered = [...filtered].sort((a, b) => {
    const lA = (a.precoVenda || a.mediaOlx || 0) - (a.compra + a.extras);
    const lB = (b.precoVenda || b.mediaOlx || 0) - (b.compra + b.extras);
    return lB - lA;
  });

  const FILTER_PILLS: { label: string; value: FilterStatus }[] = [
    { label: 'Todos', value: 'todos' },
    { label: 'Disponível', value: 'estoque' },
    { label: 'Vendido', value: 'vendido' },
    { label: 'Reservado', value: 'reservado' },
  ];

  return (
    <div className="pb-24 lg:pb-12 min-h-screen animate-in fade-in duration-500">

      {/* ── Sticky Header ── */}
      <header className="sticky top-0 z-30 bg-[#f7f9fb]/80 backdrop-blur-md px-6 h-16 flex items-center justify-between border-b border-[#1e293b]/10">
        <h2 className="font-heading font-extrabold text-xl tracking-tight text-primary">Estoque</h2>
        <div className="flex items-center gap-4">
          {/* Search */}
          <div className="relative hidden sm:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant w-4 h-4" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="bg-surface-container-low border-none rounded-full pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-secondary/20 w-64 outline-none"
              placeholder="Buscar dispositivos..."
              type="text"
            />
          </div>
          {/* Action buttons */}
          <div className="flex items-center gap-2">
            <Link href="/venda">
              <button className="p-2 hover:bg-surface-container-high rounded-xl transition-colors text-primary" title="Registrar Venda">
                <Receipt className="w-5 h-5" />
              </button>
            </Link>
            <button 
              onClick={openNew} 
              className="bg-primary text-white p-2 rounded-xl flex items-center justify-center hover:opacity-90 transition-opacity"
              title="Novo Item"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <div className="p-6 max-w-7xl mx-auto">
        {/* ── Filters Section ── */}
        <section className="mb-8 flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
          {/* Status pills */}
          <div className="flex flex-wrap gap-2">
            {FILTER_PILLS.map(f => (
              <button
                key={f.value}
                onClick={() => setFilterStatus(f.value)}
                className={cn(
                  'px-4 py-2 rounded-full text-xs font-semibold tracking-wide transition-all',
                  filterStatus === f.value
                    ? 'bg-primary text-white'
                    : 'bg-surface-container-high text-on-surface-variant hover:bg-surface-container-highest'
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
          {/* Dropdowns */}
          <div className="flex gap-3 w-full md:w-auto">
            <select
              value={filterCat}
              onChange={e => setFilterCat(e.target.value)}
              className="bg-surface-container-low border-none rounded-xl text-xs font-medium py-2 px-4 flex-1 md:flex-none outline-none cursor-pointer"
            >
              <option value="todos">Categoria: Todos</option>
              <option value="celular">Celular</option>
              <option value="tablet">Tablet</option>
              <option value="notebook">Notebook</option>
              <option value="smartwatch">Smartwatch</option>
              <option value="acessorio">Acessório</option>
            </select>
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value as 'novo' | 'antigo' | 'lucro')}
              className="bg-surface-container-low border-none rounded-xl text-xs font-medium py-2 px-4 flex-1 md:flex-none outline-none cursor-pointer"
            >
              <option value="novo">Ordenar: Mais Novo</option>
              <option value="antigo">Ordenar: Mais Antigo</option>
              <option value="lucro">Ordenar: Maior Lucro</option>
            </select>
          </div>
        </section>

        {/* ── Card Grid ── */}
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-16 text-center bg-surface-container-low rounded-3xl">
            <Package className="w-12 h-12 text-on-surface-variant/20 mb-4" />
            <h3 className="text-lg font-heading font-medium text-primary mb-2">
              {inventory.length === 0 ? 'Seu estoque está vazio' : 'Nenhum item encontrado'}
            </h3>
            <p className="text-sm text-on-surface-variant max-w-xs">
              {inventory.length === 0
                ? 'Adicione itens manualmente ou importe direto da calculadora.'
                : 'Tente ajustar os filtros de busca.'}
            </p>
          </div>
        ) : (
          <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6">
            {filtered.map(item => (
              <InventoryCardView
                key={item.id}
                item={item}
                onClick={() => { setEditingItem(item); setPrefillData(undefined); setModalOpen(true); }}
              />
            ))}
          </section>
        )}
      </div>

      {/* Mobile FAB */}
      <button
        onClick={openNew}
        className="lg:hidden fixed bottom-24 right-6 w-14 h-14 bg-primary text-white rounded-full shadow-2xl flex items-center justify-center z-40 active:scale-95 transition-transform"
      >
        <Plus className="w-7 h-7" />
      </button>

      <ItemModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        initialData={editingItem || prefillData}
        onSave={handleSave}
        onDelete={removeInventoryItem}
      />
    </div>
  );
}

export default function EstoquePage() {
  return (
    <Suspense fallback={<div className="animate-pulse flex-1 min-h-full bg-surface" />}>
      <EstoqueContent />
    </Suspense>
  );
}
