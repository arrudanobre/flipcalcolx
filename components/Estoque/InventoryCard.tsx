import { InventoryItem } from '@/lib/store';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { differenceInDays, parseISO } from 'date-fns';
import { Battery, Calendar, DollarSign, Image as ImageIcon, Tag } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Props {
  item: InventoryItem;
  onClick: () => void;
}

export function InventoryCard({ item, onClick }: Props) {
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(val);
  };

  const custoTotal = item.compra + item.extras;
  const lucroEstimado = item.precoVenda - custoTotal;
  const margem = custoTotal > 0 ? (lucroEstimado / custoTotal) * 100 : 0;

  let days = 0;
  if (item.status !== 'vendido') {
    days = differenceInDays(new Date(), parseISO(item.dataCompra));
  } else if (item.soldDate) {
    days = differenceInDays(parseISO(item.soldDate), parseISO(item.dataCompra));
  }

  const isGreen = days <= 14;
  const isYellow = days > 14 && days <= 30;
  const isRed = days > 30;

  const photo = item.photos && item.photos.length > 0 ? item.photos[0] : null;

  return (
    <Card 
      className="bg-surface-container-lowest border-transparent shadow-ambient rounded-xl overflow-hidden cursor-pointer hover:shadow-[0_20px_40px_rgba(25,28,30,0.08)] transition-all duration-200 group flex flex-col h-full"
      onClick={onClick}
    >
      {/* Cover Image */}
      <div className="w-full h-40 bg-surface-container flex items-center justify-center overflow-hidden relative">
        {photo ? (
          <img src={photo} alt={item.nome} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <ImageIcon className="w-10 h-10 text-on-surface-variant/30" />
        )}
        <div className="absolute top-3 left-3 flex gap-2">
          <Badge className="bg-primary-container text-white border-transparent">
            {item.categoria}
          </Badge>
          <Badge className={cn(
            "text-white border-transparent",
            item.status === 'estoque' && "bg-surface-tint",
            item.status === 'anunciado' && "bg-blue-500",
            item.status === 'reservado' && "bg-yellow-500",
            item.status === 'vendido' && "bg-secondary"
          )}>
            {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
          </Badge>
        </div>
      </div>

      <CardContent className="p-5 flex-1 flex flex-col">
        <h3 className="font-heading font-bold text-lg text-primary line-clamp-2 leading-tight mb-2">
          {item.nome}
        </h3>

        <div className="flex flex-wrap items-center gap-3 mt-auto pt-4 mb-4">
          <div className="flex items-center text-xs text-on-surface-variant font-medium">
            <DollarSign className="w-3.5 h-3.5 mr-1" />
            Custo: {formatCurrency(custoTotal)}
          </div>
          <div className={cn("flex items-center text-xs font-bold", margem >= 0 ? "text-secondary" : "text-tertiary")}>
            <Tag className="w-3.5 h-3.5 mr-1" />
            Margem: {margem.toFixed(1)}%
          </div>
          {item.categoria === 'celular' && item.bateria !== undefined && (
            <div className="flex items-center text-xs text-on-surface-variant font-medium">
              <Battery className="w-3.5 h-3.5 mr-1" />
              {item.bateria}%
            </div>
          )}
        </div>

        <div className="border-t border-surface-container pt-3 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-on-surface-variant" />
            <span className="text-xs text-on-surface-variant font-medium">
              {item.status === 'vendido' ? 'Vendido em ' + days + 'd' : 'Idade do estoque'}
            </span>
          </div>
          {item.status !== 'vendido' && (
            <Badge variant="outline" className={cn(
              "border-transparent text-white text-[10px] px-1.5 py-0 h-5",
              isGreen && "bg-secondary",
              isYellow && "bg-yellow-500",
              isRed && "bg-tertiary"
            )}>
              {days}d
            </Badge>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
