import { useEffect, useState, useRef } from 'react';
import { InventoryItem, InventoryCategory, InventoryStatus } from '@/lib/store';
import { compressImage } from '@/lib/imageProcessor';
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from '@/components/ui/dialog';
import { Smartphone, Tablet, Watch, Headphones, Camera, Upload, Trash2, X, Package, Laptop, Car, Receipt } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialData?: InventoryItem;
  onSave: (data: Omit<InventoryItem, 'id'> | InventoryItem) => void;
  onDelete?: (id: number) => void;
}

const DEFAULT_STATE: Omit<InventoryItem, 'id'> = {
  nome: '',
  categoria: 'celular',
  compra: 0,
  extras: 0,
  precoVenda: 0,
  mediaOlx: 0,
  dataCompra: new Date().toISOString().split('T')[0],
  soldDate: null,
  status: 'estoque',
  precoReal: 0,
  obs: '',
  photos: [],
  imei: '',
  cor: '',
  bateria: 100,
  storage: '128GB',
  caixa: false,
  nota: false,
  garantia: false,
  icloud: false,
  acessorios: false,
};

export function ItemModal({ open, onOpenChange, initialData, onSave, onDelete }: Props) {
  const [formData, setFormData] = useState<Omit<InventoryItem, 'id'> | InventoryItem>(DEFAULT_STATE);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [condicao, setCondicao] = useState('Boa');

  useEffect(() => {
    if (open) {
      if (initialData) {
        setFormData({ ...initialData, photos: initialData.photos ?? [] });
      } else {
        setFormData(DEFAULT_STATE);
      }
    }
  }, [open, initialData]);

  const handleChange = (field: keyof InventoryItem, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleImages = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    if (formData.photos.length + files.length > 4) {
      alert('Máximo de 4 fotos nesta visualização.');
      return;
    }

    try {
      const compressed = await Promise.all(files.map(f => compressImage(f)));
      setFormData(prev => ({ ...prev, photos: [...prev.photos, ...compressed] }));
    } catch (error) {
      console.error(error);
      alert('Erro ao processar as imagens.');
    }
  };

  const submit = () => {
    if (!formData.nome || formData.compra <= 0) {
      alert('Preencha pelo menos Nome e Preço de Compra.');
      return;
    }
    const finalData = { ...formData, obs: condicao ? `Condição: ${condicao}. ${formData.obs}` : formData.obs };
    onSave(finalData);
    onOpenChange(false);
  };

  // Calculations for Financial Card
  const custoTotal = formData.compra + formData.extras;
  const precoRef = formData.precoVenda || formData.mediaOlx || 0;
  const lucroEstimado = precoRef - custoTotal;
  const margem = custoTotal > 0 ? (lucroEstimado / custoTotal) * 100 : 0;

  const getCategoryIcon = (cat: string) => {
    switch (cat) {
      case 'celular': return <Smartphone className="w-5 h-5" />;
      case 'tablet': return <Tablet className="w-5 h-5" />;
      case 'notebook': return <Laptop className="w-5 h-5" />;
      case 'veiculo': return <Car className="w-5 h-5" />;
      case 'eletronico': return <Watch className="w-5 h-5" />;
      default: return <Headphones className="w-5 h-5" />;
    }
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val).replace('$', 'R$');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] h-[95vh] sm:max-w-[95vw] lg:max-w-[1400px] overflow-y-auto bg-surface p-0 border-transparent shadow-ambient !rounded-3xl gap-0">
        <DialogTitle className="sr-only">Adicionar ao Estoque</DialogTitle>
        <div className="p-6 md:p-10 min-h-full flex flex-col">
          
          <header className="flex flex-col md:flex-row justify-between md:items-center gap-4 mb-10">
            <div>
              <h2 className="text-3xl font-heading font-extrabold text-primary tracking-tight">
                {initialData ? 'Editar Produto' : 'Adicionar Novo Produto'}
              </h2>
              <p className="font-sans text-on-surface-variant text-sm mt-1">Preencha o inventário com dados técnicos e financeiros precisos.</p>
            </div>
            <button onClick={() => onOpenChange(false)} className="px-6 py-2.5 rounded-xl bg-surface-container-high text-on-surface font-semibold hover:bg-surface-container-highest transition-colors flex items-center gap-2 self-start md:self-auto outline-none">
              <X className="w-5 h-5" /> Cancelar
            </button>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 flex-1">
            
            {/* Left Column: Media & Classification */}
            <div className="lg:col-span-5 flex flex-col gap-8">
              
              <section className="bg-surface-container-lowest rounded-2xl p-6 shadow-sm">
                <h3 className="font-sans text-sm font-bold uppercase tracking-widest text-on-surface-variant mb-4">Fotografia do Produto</h3>
                <div className="grid grid-cols-2 gap-4">
                  
                  {Array.from({ length: 4 }).map((_, i) => {
                    const photo = formData.photos[i];
                    
                    if (photo) {
                      return (
                        <div key={i} className="aspect-square relative group overflow-hidden rounded-xl bg-surface-container-low border border-surface-container">
                          <img src={photo} alt="" className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-primary/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <button onClick={() => setFormData(p => ({ ...p, photos: p.photos.filter((_, idx) => idx !== i) }))} className="p-2 bg-white/20 rounded-full hover:bg-white/40">
                              <Trash2 className="w-6 h-6 text-white" />
                            </button>
                          </div>
                        </div>
                      );
                    }
                    
                    if (i === formData.photos.length) {
                      return (
                        <div key={i} onClick={() => fileInputRef.current?.click()} className="aspect-square bg-surface-container-low rounded-xl flex flex-col items-center justify-center border-2 border-dashed border-outline-variant/30 hover:bg-surface-container transition-colors cursor-pointer group">
                          <Camera className="w-8 h-8 text-outline-variant group-hover:text-primary transition-colors" />
                          <span className="font-sans text-[10px] font-bold uppercase mt-2 text-outline-variant">Adicionar Foto</span>
                        </div>
                      );
                    }

                    return (
                      <div key={i} onClick={() => fileInputRef.current?.click()} className="aspect-square bg-surface-container-low rounded-xl flex flex-col items-center justify-center border-2 border-dashed border-outline-variant/30 hover:bg-surface-container transition-colors cursor-pointer">
                        <Upload className="w-8 h-8 text-outline-variant opacity-50" />
                      </div>
                    );
                  })}
                </div>
                <input type="file" multiple accept="image/*" className="hidden" ref={fileInputRef} onChange={handleImages} />
                <p className="font-sans mt-4 text-[11px] text-on-surface-variant leading-relaxed">Recomendado: 4 fotos de alta resolução mostrando todos os ângulos e estado da tela.</p>
              </section>

              <section className="bg-surface-container-lowest rounded-2xl p-6 shadow-sm">
                <h3 className="font-sans text-sm font-bold uppercase tracking-widest text-on-surface-variant mb-6">Classificação</h3>
                <div className="space-y-6">
                  <div>
                    <label className="font-sans block text-xs font-bold text-on-surface-variant mb-2 uppercase tracking-tighter">Categoria</label>
                    <div className="grid grid-cols-2 lg:grid-cols-3 gap-2">
                      {['celular', 'tablet', 'notebook', 'eletronico', 'veiculo', 'outro'].map(cat => (
                        <button 
                          key={cat}
                          onClick={() => handleChange('categoria', cat)}
                          className={cn(
                            "flex items-center gap-2 px-3 py-3 rounded-xl text-sm font-semibold transition-colors",
                            formData.categoria === cat 
                              ? "bg-primary text-white" 
                              : "bg-surface-container-low text-on-surface hover:bg-surface-container"
                          )}
                        >
                          {getCategoryIcon(cat)}
                          <span className="capitalize">{cat}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="font-sans block text-xs font-bold text-on-surface-variant mb-2 uppercase tracking-tighter">Status</label>
                    <div className="flex flex-wrap gap-2">
                       {['estoque', 'anunciado', 'reservado', 'vendido'].map(st => (
                          <button 
                            key={st}
                            onClick={() => handleChange('status', st)}
                            className={cn(
                              "px-4 py-2 rounded-full text-xs font-bold flex items-center gap-1 transition-all uppercase tracking-wider",
                              formData.status === st ? "bg-secondary text-white shadow-ambient" : "bg-surface-container-high text-on-surface-variant hover:bg-surface-container-highest"
                            )}
                          >
                           {st}
                           {formData.status === st && <X className="w-3 h-3 ml-1 opacity-50" />}
                          </button>
                       ))}
                    </div>
                  </div>
                </div>
              </section>

            </div>

            {/* Right Column: Product Specs & Financials */}
            <div className="lg:col-span-7 flex flex-col gap-8">
              
              <section className="bg-surface-container-lowest rounded-2xl p-8 shadow-sm">
                <h3 className="font-sans text-sm font-bold uppercase tracking-widest text-on-surface-variant mb-6">Especificações do Produto</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="md:col-span-2">
                    <label className="font-sans block text-xs font-bold text-on-surface-variant mb-2 uppercase tracking-tighter">Nome do Produto</label>
                    <input 
                      type="text" 
                      value={formData.nome}
                      onChange={e => handleChange('nome', e.target.value)}
                      placeholder="Ex. iPhone 15 Pro Max"
                      className="w-full bg-surface-container-low border-0 rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/20 text-on-surface font-medium placeholder:text-outline-variant outline-none" 
                    />
                  </div>
                  <div>
                    <label className="font-sans block text-xs font-bold text-on-surface-variant mb-2 uppercase tracking-tighter">Média OLX (Ref)</label>
                    <input 
                      type="number" 
                      value={formData.mediaOlx || ''}
                      onChange={e => handleChange('mediaOlx', Number(e.target.value))}
                      placeholder="Valor de pesquisa"
                      className="w-full bg-surface-container-low border-0 rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/20 text-on-surface font-medium outline-none" 
                    />
                  </div>
                  <div>
                    <label className="font-sans block text-xs font-bold text-on-surface-variant mb-2 uppercase tracking-tighter">Cor / Detalhe</label>
                    <input 
                      type="text" 
                      value={formData.cor || ''}
                      onChange={e => handleChange('cor', e.target.value)}
                      placeholder="Ex: Titânio Natural"
                      className="w-full bg-surface-container-low border-0 rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/20 text-on-surface font-medium outline-none" 
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="font-sans block text-xs font-bold text-on-surface-variant mb-2 uppercase tracking-tighter">IMEI / Serial Number</label>
                    <input 
                      type="text" 
                      value={formData.imei || ''}
                      onChange={e => handleChange('imei', e.target.value)}
                      placeholder="Digite os 15 dígitos do IMEI ou Serial Number"
                      className="w-full bg-surface-container-low border-0 rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/20 text-on-surface font-mono placeholder:text-outline-variant outline-none" 
                    />
                    <p className="font-sans mt-1.5 text-[10px] text-on-surface-variant/70 italic">Recomendado para Celulares e Tablets.</p>
                  </div>
                  <div>
                    <label className="font-sans block text-xs font-bold text-on-surface-variant mb-2 uppercase tracking-tighter">Capacidade</label>
                    <div className="flex gap-2">
                      {['64GB', '128GB', '256GB', '512GB'].map(cap => (
                        <button 
                          key={cap}
                          onClick={() => handleChange('storage', cap)}
                          className={cn(
                            "flex-1 py-2.5 rounded-xl text-xs font-bold transition-colors",
                            formData.storage === cap ? "bg-primary text-white shadow-ambient" : "bg-surface-container-low text-on-surface hover:bg-surface-container"
                          )}
                        >
                          {cap}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="font-sans block text-xs font-bold text-on-surface-variant mb-2 uppercase tracking-tighter">Condição</label>
                    <select 
                      value={condicao}
                      onChange={e => setCondicao(e.target.value)}
                      className="w-full h-12 bg-surface-container-low border-0 rounded-xl px-4 py-3 text-on-surface font-medium outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer appearance-none"
                    >
                      <option value="Novo (Lacrado)">Novo (Lacrado)</option>
                      <option value="Como Novo">Como Novo</option>
                      <option value="Boa">Boa</option>
                      <option value="Com Marcas">Com Marcas</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-sans block text-xs font-bold text-on-surface-variant mb-2 uppercase tracking-tighter">
                      Saúde da Bateria <span className="normal-case text-outline-variant font-normal">(opcional)</span>
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={formData.bateria ?? ''}
                        onChange={e => handleChange('bateria', e.target.value === '' ? undefined : Number(e.target.value))}
                        placeholder="Ex: 87"
                        className="w-full bg-surface-container-low border-0 rounded-xl px-4 py-3 text-on-surface font-medium outline-none focus:ring-2 focus:ring-primary/20 pr-10 placeholder:text-outline-variant"
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant font-bold text-sm">%</span>
                    </div>
                  </div>
                </div>
              </section>

              <section className="bg-surface-container-lowest rounded-2xl p-8 shadow-sm">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="font-sans text-sm font-bold uppercase tracking-widest text-on-surface-variant">Base Financeira</h3>
                  <div className="flex items-center gap-3">
                    <span className="font-sans text-xs font-bold text-on-surface-variant uppercase tracking-tighter">Gastos Extras: {formatCurrency(formData.extras)}</span>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-end">
                  <div className="relative">
                    <label className="font-sans block text-xs font-bold text-on-surface-variant mb-2 uppercase tracking-tighter">Preço de Compra (Custo)</label>
                    <div className="relative">
                      <span className="font-heading absolute left-4 top-1/2 -translate-y-1/2 font-bold text-on-surface-variant text-xl">R$</span>
                      <input 
                        type="number" 
                        value={formData.compra || ''}
                        onChange={e => handleChange('compra', Number(e.target.value))}
                        placeholder="0.00"
                        className="w-full bg-surface-container-low border-0 rounded-2xl pl-12 pr-4 py-6 text-4xl font-heading font-black text-primary placeholder:text-outline-variant focus:ring-2 focus:ring-secondary/20 transition-all outline-none" 
                      />
                    </div>
                    
                    <div className="mt-4 flex gap-2">
                       <input 
                          type="number" 
                          placeholder="Extras"
                          value={formData.extras || ''}
                          onChange={e => handleChange('extras', Number(e.target.value))}
                          className="w-full bg-surface-container-low border-0 rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/20 text-on-surface font-medium outline-none text-sm placeholder:text-outline-variant"
                       />
                       <input 
                          type="number" 
                          placeholder="Preço Venda (Desejado)"
                          value={formData.precoVenda || ''}
                          onChange={e => handleChange('precoVenda', Number(e.target.value))}
                          className="w-full bg-surface-container-low border-0 rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/20 text-on-surface font-medium outline-none text-sm placeholder:text-outline-variant flex-[1.5]"
                       />
                    </div>
                  </div>

                  <div className={cn("p-6 rounded-2xl flex flex-col gap-4 border transition-colors", lucroEstimado > 0 ? 'bg-secondary/5 border-secondary/10' : custoTotal > 0 ? 'bg-[#ffdad6]/20 border-[#ba1a1a]/10' : 'bg-surface-container-low border-transparent')}>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-sans text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Est. Revenda</p>
                        <p className={cn("font-heading text-2xl font-black", precoRef > 0 ? 'text-primary' : 'text-on-surface-variant')}>{formatCurrency(precoRef)}</p>
                        {formData.precoVenda === 0 && formData.mediaOlx > 0 && (
                          <p className="text-[10px] text-on-surface-variant mt-0.5">via média OLX</p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="font-sans text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Target ROI</p>
                        <p className={cn("font-heading text-xl font-bold", margem > 0 ? 'text-[#006c49]' : margem < 0 ? 'text-[#ba1a1a]' : 'text-on-surface-variant')}>
                          {margem >= 0 ? '+' : ''}{margem.toFixed(1)}%
                        </p>
                      </div>
                    </div>
                    <div className="h-px bg-surface-container" />
                    <div className="flex items-center justify-between">
                      <p className="font-sans text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Lucro Líquido</p>
                      <p className={cn("font-heading text-xl font-black", lucroEstimado > 0 ? 'text-[#006c49]' : lucroEstimado < 0 ? 'text-[#ba1a1a]' : 'text-on-surface-variant')}>
                        {lucroEstimado >= 0 ? '+' : ''}{formatCurrency(lucroEstimado)}
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              <div className="flex flex-col sm:flex-row gap-4 mt-2">
                {initialData && initialData.status !== 'vendido' && (
                  <Link href={`/venda?itemId=${initialData.id}`} className="flex-[0.5]">
                    <button className="w-full h-full py-5 rounded-2xl bg-secondary/10 border border-secondary/20 text-secondary font-sans font-bold text-lg hover:bg-secondary/20 transition-all flex items-center justify-center gap-2">
                      <Receipt className="w-5 h-5" />
                      Vender
                    </button>
                  </Link>
                )}
                <button 
                  onClick={submit}
                  className="flex-1 py-5 rounded-2xl bg-gradient-to-r from-primary to-primary-container text-white font-sans font-bold text-lg shadow-ambient hover:scale-[1.01] active:scale-95 transition-all flex items-center justify-center gap-3"
                >
                  <Package className="w-6 h-6" />
                  {initialData ? 'Salvar Alterações' : 'Adicionar ao Estoque'}
                </button>
                {initialData && onDelete && (
                  <button 
                    onClick={() => {
                        if (confirm('Deletar permanentemente?')) {
                          onDelete(initialData.id);
                          onOpenChange(false);
                        }
                    }}
                    className="px-10 py-5 rounded-2xl bg-tertiary/10 border border-tertiary/20 text-tertiary font-sans font-bold text-lg hover:bg-tertiary/20 transition-all"
                  >
                    Excluir
                  </button>
                )}
              </div>

            </div>
          </div>

        </div>
      </DialogContent>
    </Dialog>
  );
}
