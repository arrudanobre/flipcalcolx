import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export type FlipVerdict = "excelente" | "bom" | "limite" | "insuficiente" | "prejuizo";

export interface Flip {
  id: number;
  data: string;
  nome: string;
  compra: number;
  extras: number;
  custo: number;
  mediaOlx: number;
  lucro: number;
  margem: number;
  veredicto: FlipVerdict;
}

export type InventoryCategory = "celular" | "notebook" | "tablet" | "veiculo" | "eletronico" | "outro";
export type InventoryStatus = "estoque" | "anunciado" | "reservado" | "vendido";

export interface InventoryItem {
  id: number;
  nome: string;
  categoria: InventoryCategory;
  compra: number;
  extras: number;
  precoVenda: number;
  mediaOlx: number;
  dataCompra: string;
  soldDate: string | null;
  status: InventoryStatus;
  precoReal: number;
  obs: string;
  photos: string[];

  // Campos condicionais de Celular
  imei?: string;
  cor?: string;
  bateria?: number;
  storage?: string;
  caixa?: boolean;
  nota?: boolean;
  garantia?: boolean;
  icloud?: boolean;
  acessorios?: boolean;
}

interface FlipCalcState {
  flips: Flip[];
  inventory: InventoryItem[];
  
  // Ações - Flips
  addFlip: (flip: Omit<Flip, 'id'>) => void;
  removeFlip: (id: number) => void;
  clearFlips: () => void;

  // Ações - Inventory
  addInventoryItem: (item: Omit<InventoryItem, 'id'>) => void;
  updateInventoryItem: (id: number, item: Partial<InventoryItem>) => void;
  removeInventoryItem: (id: number) => void;
  clearInventory: () => void;

  // Utilitários
  minMargin: number;
  setMinMargin: (m: number) => void;
  importData: (data: { flips: Flip[]; inventory: InventoryItem[] }) => void;
}

export const useStore = create<FlipCalcState>()(
  persist(
    (set) => ({
      flips: [],
      inventory: [],
      minMargin: 20, // default 20%
      setMinMargin: (m) => set({ minMargin: m }),

      addFlip: (flip) => set((state) => ({
        flips: [{ ...flip, id: Date.now() }, ...state.flips]
      })),
      
      removeFlip: (id) => set((state) => ({
        flips: state.flips.filter(f => f.id !== id)
      })),

      clearFlips: () => set({ flips: [] }),

      addInventoryItem: (item) => set((state) => ({
        inventory: [{ ...item, id: Date.now() }, ...state.inventory]
      })),

      updateInventoryItem: (id, updatedFields) => set((state) => ({
        inventory: state.inventory.map(item => 
          item.id === id ? { ...item, ...updatedFields } : item
        )
      })),

      removeInventoryItem: (id) => set((state) => ({
        inventory: state.inventory.filter(i => i.id !== id)
      })),

      clearInventory: () => set({ inventory: [] }),

      importData: (data) => set({
        flips: data.flips || [],
        inventory: data.inventory || []
      })
    }),
    {
      name: 'flipcalc-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
