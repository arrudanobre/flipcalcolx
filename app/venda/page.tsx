'use client';

import { useState, useMemo, Suspense } from 'react';
import { useStore } from '@/lib/store';
import { 
  Receipt, 
  User, 
  Calendar, 
  Package, 
  DollarSign, 
  CreditCard, 
  CheckCircle, 
  XCircle,
  TrendingUp,
  ArrowRight,
  ChevronRight,
  Plus,
  Smartphone
} from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { cn } from '@/lib/utils';

const formatCurrency = (val: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

function RegistrarVendaContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { inventory, updateInventoryItem } = useStore();
  
  // Get pre-selected item from URL (if coming from inventory)
  const preSelectedId = searchParams.get('itemId');
  
  const [formData, setFormData] = useState({
    itemId: preSelectedId ? Number(preSelectedId) : '',
    cliente: '',
    canal: '',
    dataVenda: new Date().toISOString().split('T')[0],
    precoVenda: '',
    metodoPagamento: '',
  });

  const selectedItem = useMemo(() => {
    return inventory.find(i => i.id === Number(formData.itemId));
  }, [inventory, formData.itemId]);

  const availableItems = inventory.filter(i => i.status !== 'vendido');

  const financialSummary = useMemo(() => {
    if (!selectedItem) return null;
    
    const custo = selectedItem.compra + selectedItem.extras;
    const venda = Number(formData.precoVenda) || 0;
    
    // Tax estimation based on payment method
    let taxa = 0;
    if (formData.metodoPagamento === 'Cartão de Débito') taxa = venda * 0.02;
    if (formData.metodoPagamento === 'Cartão de Crédito') taxa = venda * 0.05;
    if (formData.metodoPagamento === 'Parcelado') taxa = venda * 0.06;

    const lucro = venda - custo - taxa;
    const margem = custo > 0 ? (lucro / custo) * 100 : 0;
    
    return { custo, venda, taxa, lucro, margem };
  }, [selectedItem, formData.precoVenda, formData.metodoPagamento]);

  const handleConfirm = () => {
    if (!formData.itemId || !formData.precoVenda || !formData.metodoPagamento) {
      alert('Por favor, preencha o item, preço de venda e método de pagamento.');
      return;
    }

    if (selectedItem) {
      updateInventoryItem(selectedItem.id, {
        status: 'vendido',
        soldDate: formData.dataVenda,
        precoReal: Number(formData.precoVenda),
        obs: formData.cliente ? `Comprado por: ${formData.cliente} (${formData.canal})` : selectedItem.obs
      });
      alert('Venda registrada com sucesso!');
      router.push('/dashboard');
    }
  };

  return (
    <div className="flex-1 p-4 md:p-8 bg-surface-container-low min-h-screen">
      {/* Breadcrumbs */}
      <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant mb-6">
        <span className="opacity-50">Dashboard</span>
        <ChevronRight className="w-3 h-3 opacity-30" />
        <span className="opacity-50">Vendas</span>
        <ChevronRight className="w-3 h-3 opacity-30" />
        <span className="text-primary">Registrar Nova Venda</span>
      </div>

      {/* Header */}
      <div className="mb-10">
        <h1 className="text-3xl md:text-5xl font-black font-heading text-primary tracking-tighter">Registrar Venda</h1>
        <p className="text-on-surface-variant mt-2 text-sm md:text-base">Atualize seu estoque e acompanhe o lucro real desta transação.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 max-w-7xl mx-auto">
        {/* Left Column: Forms */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* Item Selection Card */}
          <section className="bg-surface-container-lowest rounded-[2rem] p-6 md:p-10 shadow-sm border border-[#c5c6cd]/20">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 rounded-2xl bg-primary-container flex items-center justify-center text-white">
                <Package className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-black text-primary font-heading tracking-tight">Qual item foi vendido?</h2>
            </div>
            
            <div className="space-y-2">
              <label className="text-[11px] font-black text-on-surface-variant uppercase tracking-widest ml-1">Selecionar do Estoque</label>
              <select 
                value={formData.itemId}
                onChange={e => setFormData({ ...formData, itemId: e.target.value })}
                className="w-full px-5 py-4 bg-surface-container-low border-0 focus:ring-2 focus:ring-primary rounded-2xl text-on-surface font-medium transition-all appearance-none cursor-pointer"
              >
                <option value="">Escolha um item...</option>
                {availableItems.map(item => (
                  <option key={item.id} value={item.id}>
                    {item.nome} - {formatCurrency(item.compra)} (Custo)
                  </option>
                ))}
              </select>
            </div>
            
            {selectedItem && (
               <div className="mt-6 p-4 rounded-2xl bg-primary/5 border border-primary/10 flex items-center gap-4">
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-white/50 border border-primary/10">
                    {selectedItem.photos?.[0] ? (
                      <img src={selectedItem.photos[0]} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-primary/20">
                        <Smartphone className="w-8 h-8" />
                      </div>
                    )}
                  </div>
                  <div>
                    <h4 className="font-bold text-primary">{selectedItem.nome}</h4>
                    <p className="text-xs text-on-surface-variant">IMEI: {selectedItem.imei || 'N/A'}</p>
                  </div>
               </div>
            )}
          </section>

          {/* Customer Info Card */}
          <section className="bg-surface-container-lowest rounded-[2rem] p-6 md:p-10 shadow-sm border border-[#c5c6cd]/20">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 rounded-2xl bg-surface-container-high flex items-center justify-center text-primary">
                <User className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-black text-primary font-heading tracking-tight">Informações do Cliente</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[11px] font-black text-on-surface-variant uppercase tracking-widest ml-1">Nome do Comprador</label>
                <input 
                  type="text"
                  placeholder="Ex: João Silva"
                  value={formData.cliente}
                  onChange={e => setFormData({ ...formData, cliente: e.target.value })}
                  className="w-full px-5 py-4 bg-surface-container-low border-0 focus:ring-2 focus:ring-primary rounded-2xl text-on-surface placeholder:text-outline-variant transition-all font-medium"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[11px] font-black text-on-surface-variant uppercase tracking-widest ml-1">Origem do Lead</label>
                <select 
                  value={formData.canal}
                  onChange={e => setFormData({ ...formData, canal: e.target.value })}
                  className="w-full px-5 py-4 bg-surface-container-low border-0 focus:ring-2 focus:ring-primary rounded-2xl text-on-surface transition-all appearance-none cursor-pointer font-medium"
                >
                  <option value="">Selecione o canal...</option>
                  <option value="Facebook">Facebook / Marketplace</option>
                  <option value="OLX">OLX</option>
                  <option value="Instagram">Instagram</option>
                  <option value="WhatsApp">WhatsApp / Contatos</option>
                  <option value="Indicação">Indicação</option>
                  <option value="Outro">Outro</option>
                </select>
              </div>
            </div>
          </section>

          {/* Sale Details Card */}
          <section className="bg-surface-container-lowest rounded-[2rem] p-6 md:p-10 shadow-sm border border-[#c5c6cd]/20">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 rounded-2xl bg-secondary-container flex items-center justify-center text-[#002113]">
                <Receipt className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-black text-primary font-heading tracking-tight">Detalhes do Recebimento</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[11px] font-black text-on-surface-variant uppercase tracking-widest ml-1">Data da Venda</label>
                <input 
                  type="date"
                  value={formData.dataVenda}
                  onChange={e => setFormData({ ...formData, dataVenda: e.target.value })}
                  className="w-full px-5 py-4 bg-surface-container-low border-0 focus:ring-2 focus:ring-primary rounded-2xl text-on-surface transition-all font-medium"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[11px] font-black text-on-surface-variant uppercase tracking-widest ml-1">Preço Final de Venda</label>
                <div className="relative">
                  <span className="absolute left-5 top-1/2 -translate-y-1/2 text-on-surface-variant font-black">R$</span>
                  <input 
                    type="number"
                    placeholder="0,00"
                    value={formData.precoVenda}
                    onChange={e => setFormData({ ...formData, precoVenda: e.target.value })}
                    className="w-full pl-12 pr-5 py-4 bg-surface-container-low border-0 focus:ring-2 focus:ring-secondary rounded-2xl text-on-surface transition-all font-black"
                  />
                </div>
              </div>
              <div className="md:col-span-2 space-y-2">
                <label className="text-[11px] font-black text-on-surface-variant uppercase tracking-widest ml-1">Forma de Pagamento</label>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                  {[
                    { label: 'Pix', icon: <TrendingUp className="w-4 h-4" /> },
                    { label: 'Dinheiro', icon: <DollarSign className="w-4 h-4" /> },
                    { label: 'Cartão de Débito', icon: <CreditCard className="w-4 h-4" /> },
                    { label: 'Cartão de Crédito', icon: <CreditCard className="w-4 h-4" /> },
                    { label: 'Parcelado', icon: <CreditCard className="w-4 h-4" /> }
                  ].map(method => (
                    <button
                      key={method.label}
                      onClick={() => setFormData({ ...formData, metodoPagamento: method.label })}
                      className={cn(
                        "flex flex-col items-center justify-center p-4 rounded-2xl transition-all gap-2 border-2",
                        formData.metodoPagamento === method.label 
                          ? "bg-primary text-white border-primary shadow-lg" 
                          : "bg-surface-container-low text-on-surface border-transparent hover:bg-surface-container-high"
                      )}
                    >
                      {method.icon}
                      <span className="text-[10px] font-bold uppercase">{method.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Right Column: Financial Summary */}
        <div className="lg:col-span-4 space-y-6">
          <section className="bg-primary text-white rounded-[2.5rem] p-8 md:p-10 sticky top-24 shadow-2xl shadow-primary/20">
            <div className="flex items-center justify-between mb-10">
               <h3 className="text-xl font-black font-heading tracking-tight">Resumo do Lucro</h3>
               <TrendingUp className="w-6 h-6 opacity-30" />
            </div>

            <div className="space-y-6">
              <div className="flex justify-between items-center text-sm">
                <span className="font-bold opacity-50 uppercase tracking-widest text-[10px]">Custo Inicial</span>
                <span className="font-black text-base">{formatCurrency(financialSummary?.custo || 0)}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="font-bold opacity-50 uppercase tracking-widest text-[10px]">Venda Bruta</span>
                <span className="font-black text-base">{formatCurrency(financialSummary?.venda || 0)}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="font-bold opacity-50 uppercase tracking-widest text-[10px]">Taxas Estimated</span>
                <span className="font-black text-base text-error-container">-{formatCurrency(financialSummary?.taxa || 0)}</span>
              </div>
              
              <div className="pt-8 border-t border-white/10 mt-8">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40">Lucro Líquido Real</label>
                <div className="mt-2 text-4xl font-black font-heading text-[#6ffbbe] tracking-tighter">
                  {formatCurrency(financialSummary?.lucro || 0)}
                </div>
                {financialSummary && financialSummary.lucro > 0 && (
                   <div className="mt-3 flex items-center gap-2">
                      <span className="px-3 py-1 bg-secondary text-[10px] font-black rounded-full text-white uppercase tracking-wider">
                         +{financialSummary.margem.toFixed(1)}% MARGEM
                      </span>
                   </div>
                )}
              </div>
            </div>

            <div className="mt-12 space-y-4">
              <button 
                onClick={handleConfirm}
                className="w-full py-5 bg-[#6cf8bb] text-[#002113] rounded-2xl font-black text-lg flex items-center justify-center gap-3 shadow-xl active:scale-95 transition-all hover:scale-[1.02]"
              >
                <CheckCircle className="w-6 h-6" /> Confirmar Venda
              </button>
              <button 
                onClick={() => router.back()}
                className="w-full py-5 bg-white/5 text-white/50 hover:text-white hover:bg-white/10 rounded-2xl font-bold transition-all text-sm"
              >
                Cancelar
              </button>
            </div>
            
            <div className="mt-8 pt-8 border-t border-white/5">
               <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-[#6cf8bb] transition-all duration-1000" 
                    style={{ width: `${Math.min(100, (financialSummary?.lucro || 0) > 0 ? 100 : 0)}%` }}
                  ></div>
               </div>
               <p className="text-[10px] mt-3 font-bold uppercase tracking-wider opacity-30 text-center">
                  Meta de lucro atingida para este item
               </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

export default function RegistrarVendaPage() {
  return (
    <Suspense fallback={<div className="flex-1 p-8 bg-surface animate-pulse" />}>
      <RegistrarVendaContent />
    </Suspense>
  );
}
