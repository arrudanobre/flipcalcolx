import { useMemo, useEffect, useState } from 'react';
import { useStore } from '@/lib/store';
import { differenceInDays, parseISO } from 'date-fns';

export function useDashboardData() {
  const { flips, inventory } = useStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const data = useMemo(() => {
    // 1. KPI: Lucro Total (Apenas itens VENDIDOS do estoque)
    const soldItems = inventory.filter(i => i.status === 'vendido' && i.precoReal > 0);
    const totalProfit = soldItems.reduce((acc, i) => acc + (i.precoReal - (i.compra + i.extras)), 0);

    // 2. KPI: Capital Girado (Custo total dos itens vendidos)
    const capitalGirado = soldItems.reduce((acc, i) => acc + i.compra + i.extras, 0);

    // 3. KPI: Margem Média
    const avgMargin = capitalGirado > 0 ? (totalProfit / capitalGirado) * 100 : 0;

    // 4. KPI: Itens em Estoque (qtd + valor investido)
    const activeInventory = inventory.filter(i => i.status !== 'vendido');
    const activeCount = activeInventory.length;
    const activeInvested = activeInventory.reduce((acc, i) => acc + i.compra + i.extras, 0);

    // Gráfico: Top Flips (5 itens VENDIDOS mais lucrativos)
    const topFlips = soldItems
      .map(i => ({
        name: i.nome,
        value: i.precoReal - (i.compra + i.extras)
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);

    // Painel: Aging (Itens ativos ordenados por dias parado)
    const today = new Date();
    const agingItems = activeInventory.map(i => {
      // Parse YYYY-MM-DD
      const buyDate = parseISO(i.dataCompra);
      const days = differenceInDays(today, buyDate);
      return { ...i, days };
    }).sort((a, b) => b.days - a.days);

    // Gráfico: Defasagem
    // % = (mediaOlx - custo) / custo * 100
    const lagData = inventory
      .filter(i => i.mediaOlx > 0 && i.status !== 'vendido')
      .map(i => {
        const custo = i.compra + i.extras;
        const defasagem = custo > 0 ? ((i.mediaOlx - custo) / custo) * 100 : 0;
        return { name: i.nome, defasagem };
      });

    return {
      kpis: {
        totalProfit,
        capitalGirado,
        avgMargin,
        activeCount,
        activeInvested
      },
      topFlips,
      agingItems,
      lagData
    };
  }, [flips, inventory]);

  return { mounted, data };
}
