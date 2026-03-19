'use client';

import { useState } from 'react';
import { useStore } from '@/lib/store';
import { Smartphone, Target, PenTool, TrendingUp, CreditCard, Save, PackagePlus, Plus, Store, ShoppingBag, Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';

export default function CalculatorPage() {
  const router = useRouter();
  const { minMargin, flips, addFlip } = useStore();
  const [nome, setNome] = useState('');
  const [compra, setCompra] = useState<number | ''>('');
  const [margemAlvo, setMargemAlvo] = useState<number>(minMargin);
  
  const [extras, setExtras] = useState<{id: number, name: string, value: number}[]>([
    { id: 1, name: 'Reparo', value: 0 },
    { id: 2, name: 'Limpeza', value: 0 }
  ]);

  const [refs, setRefs] = useState<{id: number, platform: string, value: number | ''}[]>([
    { id: 1, platform: 'OLX', value: '' },
    { id: 2, platform: 'ML', value: '' },
    { id: 3, platform: 'FB', value: '' }
  ]);

  const handleAddExtra = () => {
    setExtras([...extras, { id: Date.now(), name: 'Novo Gasto', value: 0 }]);
  };

  const handleAddRef = () => {
    setRefs([...refs, { id: Date.now(), platform: 'OLX', value: '' }]);
  };

  const updateExtra = (id: number, field: 'name' | 'value', val: string | number) => {
    setExtras(extras.map(e => e.id === id ? { ...e, [field]: val } : e));
  };

  const updateRef = (id: number, value: number | '') => {
    setRefs(refs.map(r => r.id === id ? { ...r, value } : r));
  };

  const setPlatform = (id: number, platform: string) => {
    setRefs(refs.map(r => r.id === id ? { ...r, platform } : r));
  };

  // Calculations
  const custoBase = Number(compra) || 0;
  const totalExtras = extras.reduce((acc, curr) => acc + (Number(curr.value) || 0), 0);
  const custoTotal = custoBase + totalExtras;
  
  const validRefs = refs.filter(r => r.value !== '' && Number(r.value) > 0).map(r => Number(r.value));
  const mediaOlx = validRefs.length > 0 ? validRefs.reduce((a, b) => a + b, 0) / validRefs.length : 0;
  
  const lucroEstimado = mediaOlx > 0 ? mediaOlx - custoTotal : 0;
  const margemAtual = custoTotal > 0 ? (lucroEstimado / custoTotal) * 100 : 0;
  
  const margemDesejadaDecimal = margemAlvo / 100;
  const precoMaximoCompra = mediaOlx > 0 ? mediaOlx / (1 + margemDesejadaDecimal) - totalExtras : 0;
  
  // Dynamic colors for Teto de Compra
  let tetoBoxBg = "bg-surface-container-lowest border-transparent";
  let tetoIconBg = "bg-surface-container-low text-on-surface-variant";
  let tetoTitleColor = "text-on-surface";
  let tetoDescColor = "text-on-surface-variant";
  let tetoPriceColor = "text-primary";

  if (custoBase > 0 && mediaOlx > 0) {
    if (lucroEstimado <= 0) {
      tetoBoxBg = "bg-[#ffdad6]/30 border-[#ba1a1a]/10";
      tetoIconBg = "bg-[#ffdad6] text-[#ba1a1a]";
      tetoTitleColor = "text-[#ba1a1a]";
      tetoDescColor = "text-[#ba1a1a]/80";
      tetoPriceColor = "text-[#ba1a1a]";
    } else if (margemAtual < margemAlvo) {
      tetoBoxBg = "bg-amber-500/10 border-amber-500/20";
      tetoIconBg = "bg-amber-100 text-amber-600";
      tetoTitleColor = "text-amber-700";
      tetoDescColor = "text-amber-700/80";
      tetoPriceColor = "text-amber-600";
    } else {
      tetoBoxBg = "bg-[#6cf8bb]/30 border-[#006c49]/10";
      tetoIconBg = "bg-white text-[#006c49]";
      tetoTitleColor = "text-[#006c49]";
      tetoDescColor = "text-[#006c49]/80";
      tetoPriceColor = "text-[#006c49]";
    }
  }

  let lucroColor = "text-white";
  let margemColor = "text-white";

  if (custoBase > 0 && mediaOlx > 0) {
    if (lucroEstimado <= 0) {
      lucroColor = "text-[#ffb2b7]";
      margemColor = "text-[#ffb2b7]";
    } else if (margemAtual < margemAlvo) {
      lucroColor = "text-amber-400";
      margemColor = "text-amber-400";
    } else {
      lucroColor = "text-[#6ffbbe]";
      margemColor = "text-[#6ffbbe]";
    }
  }

  // Verdict Logic
  const getVerdictInfo = () => {
    if (custoTotal === 0 || mediaOlx === 0) return { label: 'Aguardando Dados', color: 'bg-surface-container-high', text: 'text-on-surface-variant' };
    if (lucroEstimado < 0)              return { label: 'Prejuízo Iminente',   color: 'bg-[#ba1a1a]',        text: 'text-white' };
    if (margemAtual < margemAlvo / 2)   return { label: 'Margem Insuficiente', color: 'bg-[#ffdadb]',        text: 'text-[#590016]' };
    if (margemAtual < margemAlvo)       return { label: 'Abaixo da Meta',      color: 'bg-amber-100',        text: 'text-amber-700' };
    if (margemAtual < margemAlvo * 1.5) return { label: 'Bom Negócio',         color: 'bg-[#6cf8bb]/50',     text: 'text-[#006c49]' };
    return                                     { label: 'Excelente Negócio',   color: 'bg-[#6cf8bb]',        text: 'text-[#002113]' };
  };

  const verdict = getVerdictInfo();

  const handleSave = () => {
    if (!nome || !compra || mediaOlx === 0) {
      alert('Preencha o nome, preço de compra e pelo menos uma referência para salvar.');
      return;
    }
    
    let vStr: "excelente" | "bom" | "limite" | "insuficiente" | "prejuizo";
    if (lucroEstimado < 0)               vStr = "prejuizo";
    else if (margemAtual < margemAlvo / 2)    vStr = "insuficiente";
    else if (margemAtual < margemAlvo)        vStr = "limite";
    else if (margemAtual < margemAlvo * 1.5)  vStr = "bom";
    else                                      vStr = "excelente";

    addFlip({
      data: new Date().toISOString().split('T')[0],
      nome,
      compra: Number(compra),
      extras: totalExtras,
      custo: custoTotal,
      mediaOlx,
      lucro: lucroEstimado,
      margem: margemAtual,
      veredicto: vStr
    });
    alert('Análise salva no histórico!');
  };

  const handleAddToStock = () => {
    if (!nome || !compra) {
      alert('Preencha os dados primários.');
      return;
    }
    const params = new URLSearchParams({
      nome,
      compra: String(compra),
      extras: String(totalExtras),
      precoVenda: String(mediaOlx),
      mediaOlx: String(mediaOlx)
    });
    router.push(`/estoque?add=true&${params.toString()}`);
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
  };

  return (
    <div className="px-6 pt-24 lg:pt-12 max-w-7xl mx-auto pb-32 lg:pb-12 animate-in fade-in duration-500">
      
      {/* Page Title Area */}
      <div className="mb-8 lg:flex lg:items-end lg:justify-between">
        <div>
          <h2 className="font-heading font-extrabold text-3xl lg:text-4xl text-primary tracking-tight">Calculadora de Lucro</h2>
          <p className="text-on-surface-variant font-sans mt-1">Análise em tempo real do mercado de eletrônicos.</p>
        </div>
        <div className="hidden lg:flex gap-3 mt-4 lg:mt-0">
          <button 
            onClick={() => { setNome(''); setCompra(''); setExtras([]); setRefs([{ id: 1, platform: 'OLX', value: '' }]); }}
            className="px-6 py-2.5 bg-surface-container-high text-on-surface rounded-xl font-semibold text-sm hover:bg-surface-container-highest transition-colors"
          >
            Limpar Análise
          </button>
        </div>
      </div>

      {/* Bento Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Input Column */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Product Identity Card */}
          <section className="bg-surface-container-low p-6 rounded-3xl">
            <h3 className="font-heading font-bold text-primary mb-4 flex items-center gap-2">
              <Smartphone className="w-5 h-5 text-secondary" />
              Detalhes do Dispositivo
            </h3>
            <div className="space-y-4">
              <div>
                <label className="text-[11px] font-sans font-bold uppercase tracking-wider text-on-surface-variant mb-1.5 block">Nome do Produto</label>
                <input 
                  value={nome}
                  onChange={e => setNome(e.target.value)}
                  className="w-full bg-surface-container-lowest border-none rounded-xl p-4 text-primary font-medium focus:ring-2 focus:ring-secondary/20 placeholder:text-outline-variant outline-none" 
                  placeholder="Ex: iPhone 15 Pro Max 256GB" 
                  type="text"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[11px] font-sans font-bold uppercase tracking-wider text-on-surface-variant mb-1.5 block">Preço de Compra</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant font-bold">R$</span>
                    <input 
                      value={compra}
                      onChange={e => setCompra(Number(e.target.value))}
                      className="w-full bg-surface-container-lowest border-none rounded-xl p-4 pl-10 text-primary font-bold focus:ring-2 focus:ring-secondary/20 outline-none" 
                      placeholder="0.00" 
                      type="number"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-[11px] font-sans font-bold uppercase tracking-wider text-on-surface-variant mb-1.5 block">Margem Alvo %</label>
                  <div className="relative">
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant font-bold">%</span>
                    <input 
                      value={margemAlvo}
                      onChange={e => setMargemAlvo(Number(e.target.value))}
                      className="w-full bg-surface-container-lowest border-none rounded-xl p-4 pr-10 text-primary font-bold focus:ring-2 focus:ring-secondary/20 outline-none" 
                      placeholder="20" 
                      type="number"
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Extra Costs & Market Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Dynamic Extra Costs */}
            <section className="bg-surface-container-lowest p-6 rounded-3xl shadow-ambient">
              <h3 className="font-heading font-bold text-primary mb-4 flex items-center gap-2">
                <PenTool className="w-5 h-5 text-tertiary-container" />
                Gastos Extras
              </h3>
              <div className="space-y-3">
                {extras.map((extra) => (
                  <div key={extra.id} className="flex items-center gap-2 bg-surface-container-low p-3 rounded-xl">
                    <input 
                      value={extra.name}
                      onChange={e => updateExtra(extra.id, 'name', e.target.value)}
                      className="bg-transparent border-none p-0 text-sm font-medium w-full focus:ring-0 outline-none" 
                      placeholder="Reparo" 
                      type="text"
                    />
                    <span className="text-on-surface-variant text-xs">R$</span>
                    <input 
                      value={extra.value || ''}
                      onChange={e => updateExtra(extra.id, 'value', Number(e.target.value))}
                      className="bg-transparent border-none p-0 text-sm font-bold w-16 text-right focus:ring-0 outline-none" 
                      placeholder="0" 
                      type="number"
                    />
                  </div>
                ))}
                
                <button 
                  onClick={handleAddExtra}
                  className="w-full py-2 border-2 border-dashed border-outline-variant text-on-surface-variant text-xs font-bold rounded-xl flex items-center justify-center gap-1 hover:bg-surface-container-low transition-colors"
                >
                  <Plus className="w-4 h-4" /> ADICIONAR CUSTO
                </button>
              </div>
            </section>

            {/* Market References */}
            <section className="bg-surface-container-lowest p-6 rounded-3xl shadow-ambient">
              <h3 className="font-heading font-bold text-primary mb-4 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-secondary" />
                Preço de Mercado
              </h3>
              <div className="space-y-3">
                {refs.map((ref, idx) => (
                  <div key={ref.id} className="space-y-2 p-3 bg-surface-container-low rounded-xl">
                    <div className="flex justify-between items-center">
                      <label className="text-[9px] font-black text-outline uppercase tracking-tighter">REF {idx + 1}</label>
                      <div className="flex gap-2">
                        <button 
                          onClick={() => setPlatform(ref.id, 'OLX')}
                          className={cn("w-6 h-6 rounded-full flex items-center justify-center bg-white text-[8px] font-bold text-[#37ecad] border border-transparent transition-all", ref.platform === 'OLX' && "ring-2 ring-secondary")} 
                          title="OLX"
                        >O</button>
                        <button 
                          onClick={() => setPlatform(ref.id, 'ML')}
                          className={cn("w-6 h-6 rounded-full flex items-center justify-center bg-[#fff159] text-[8px] font-bold text-[#333] border border-transparent transition-all", ref.platform === 'ML' && "ring-2 ring-secondary")} 
                          title="Mercado Livre"
                        >M</button>
                        <button 
                          onClick={() => setPlatform(ref.id, 'FB')}
                          className={cn("w-6 h-6 rounded-full flex items-center justify-center bg-[#1877F2] text-white border border-transparent transition-all", ref.platform === 'FB' && "ring-2 ring-secondary")} 
                          title="Facebook Marketplace"
                        >
                          <Store className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant font-bold text-xs">R$</span>
                      <input 
                        value={ref.value}
                        onChange={e => updateRef(ref.id, Number(e.target.value))}
                        className="w-full bg-surface-container-lowest border-none rounded-lg py-2 pl-8 pr-2 text-sm font-bold focus:ring-2 focus:ring-secondary/20 outline-none" 
                        placeholder={`Preço ${idx + 1}`} 
                        type="number"
                      />
                    </div>
                  </div>
                ))}
                
                <button 
                  onClick={handleAddRef}
                  className="w-full py-2 border-2 border-dashed border-outline-variant text-on-surface-variant text-xs font-bold rounded-xl flex items-center justify-center gap-1 hover:bg-surface-container-low transition-colors"
                >
                  <Plus className="w-4 h-4" /> ADICIONAR PREÇO
                </button>
              </div>
            </section>

          </div>
        </div>

        {/* Analysis/Results Column */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Verdict Badge & Core Result */}
          <div className="bg-primary rounded-[2.5rem] p-8 text-white relative overflow-hidden">
            {/* Abstract glow background */}
            <div className="absolute -top-24 -right-24 w-64 h-64 bg-secondary opacity-20 blur-[80px]"></div>
            
            <div className="relative z-10">
              <span className={cn("px-4 py-1.5 rounded-full text-[10px] font-black tracking-widest uppercase inline-block mb-6 shadow-lg", verdict.color, verdict.text)}>
                {verdict.label}
              </span>
              
              <p className="font-sans text-on-primary-container text-xs uppercase tracking-widest font-bold mb-2">Lucro Líquido Estimado</p>
              <h4 className={cn("font-heading font-extrabold text-5xl lg:text-6xl tracking-tighter mb-8", lucroColor)}>
                {formatCurrency(lucroEstimado)}
              </h4>
              
              <div className="grid grid-cols-2 gap-6 pt-6 border-t border-white/10">
                <div>
                  <p className="text-on-primary-container text-[10px] font-bold uppercase tracking-widest mb-1">Margem de Lucro</p>
                  <p className={cn("text-2xl font-black", margemColor)}>
                    {margemAtual.toFixed(1)}%
                  </p>
                </div>
                <div>
                  <p className="text-on-primary-container text-[10px] font-bold uppercase tracking-widest mb-1">Média de Venda</p>
                  <p className="text-2xl font-black">{formatCurrency(mediaOlx)}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Insights */}
          <div className="bg-surface-container-lowest p-6 rounded-3xl shadow-sm border border-[#c5c6cd]/30">
            <p className="text-[11px] font-sans font-bold uppercase tracking-wider text-on-surface-variant mb-4">Composição de Preço</p>
            <div className="space-y-3">
              <div className="flex justify-between items-center text-sm">
                <span className="text-on-surface-variant font-medium">Custo Bruto (Compra + Extras)</span>
                <span className="font-bold text-primary">{formatCurrency(custoTotal)}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-on-surface-variant font-medium">Média do Mercado</span>
                <span className="font-bold text-primary">{formatCurrency(mediaOlx)}</span>
              </div>
              <div className="w-full bg-surface-container h-1.5 rounded-full overflow-hidden mt-4">
                <div 
                  className={cn("h-full rounded-full", margemAtual > 0 ? 'bg-secondary' : 'bg-error')} 
                  style={{ width: `${Math.min(100, (custoTotal / (mediaOlx || 1)) * 100)}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Max Purchase Suggestion */}
          <div className={cn("p-6 rounded-3xl border transition-colors", tetoBoxBg)}>
            <div className="flex items-start gap-4">
              <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm", tetoIconBg)}>
                <Target className="w-6 h-6" />
              </div>
              <div>
                <h5 className={cn("font-bold text-sm", tetoTitleColor)}>Preço Teto de Compra</h5>
                <p className={cn("text-xs mb-3", tetoDescColor)}>Para manter sua margem alvo de {margemAlvo}%, o máximo que você deve pagar é:</p>
                <p className={cn("text-3xl font-black font-heading", tetoPriceColor)}>{formatCurrency(precoMaximoCompra)}</p>
              </div>
            </div>
          </div>

          {/* Card Rates Section */}
          <div className="bg-surface-container-lowest p-6 rounded-3xl shadow-sm border border-[#c5c6cd]/30">
            <h5 className="text-[11px] font-sans font-bold uppercase tracking-wider text-on-surface-variant mb-4 flex items-center gap-2">
              <CreditCard className="w-4 h-4" /> Estimativa de Venda na Maquininha
            </h5>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-primary">Débito</span>
                  <span className="text-[10px] text-on-surface-variant">Taxa: 2%</span>
                </div>
                <div className="text-right">
                  <p className="text-lg font-black text-primary">{formatCurrency(mediaOlx * 1.02)}</p>
                  <p className="text-[10px] text-on-surface-variant font-medium uppercase">Líquido: {formatCurrency(mediaOlx)}</p>
                </div>
              </div>
              <div className="h-px bg-surface-container w-full"></div>
              <div className="flex justify-between items-center">
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-primary">Crédito (Aprox)</span>
                  <span className="text-[10px] text-on-surface-variant">Taxa: 5%</span>
                </div>
                <div className="text-right">
                  <p className="text-lg font-black text-primary">{formatCurrency(mediaOlx * 1.05)}</p>
                  <p className="text-[10px] text-on-surface-variant font-medium uppercase">Líquido: {formatCurrency(mediaOlx)}</p>
                </div>
              </div>
              <div className="h-px bg-surface-container w-full"></div>
              <div className="flex justify-between items-start">
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-primary">Parcelamento</span>
                  <span className="text-[10px] text-on-surface-variant uppercase font-medium">Plano Máx 6x</span>
                </div>
                <div className="text-right flex flex-col items-end">
                  <p className="text-lg font-black text-primary">6x de {formatCurrency((mediaOlx * 1.05) / 6)}</p>
                  <span className="mt-1 px-2 py-0.5 bg-secondary/10 text-secondary text-[9px] font-black rounded-full uppercase tracking-wider border border-secondary/20">
                      Margem Protegida
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Action Stack */}
          <div className="space-y-4">
            <button 
              onClick={handleAddToStock}
              className="w-full bg-primary text-white py-5 rounded-2xl font-bold text-lg hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3 shadow-ambient"
            >
              <PackagePlus className="w-6 h-6" /> Repassar ao Estoque
            </button>
            <button 
              onClick={handleSave}
              className="w-full bg-surface-container-lowest text-primary border border-[#c5c6cd]/30 py-5 rounded-2xl font-bold text-lg hover:bg-surface-container-low transition-all flex items-center justify-center gap-3"
            >
              <Save className="w-6 h-6" /> Salvar Análise no Histórico
            </button>
          </div>


        </div>
      </div>
    </div>
  );
}
