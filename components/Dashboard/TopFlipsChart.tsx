import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

export function TopFlipsChart({ data }: { data: any[] }) {
  if (data.length === 0) {
    return (
      <Card className="bg-surface-container-lowest border-transparent shadow-ambient rounded-xl h-full flex flex-col">
        <CardHeader>
          <CardTitle className="text-lg font-heading text-primary">Top Flips</CardTitle>
        </CardHeader>
        <CardContent className="flex-1 flex items-center justify-center text-on-surface-variant font-sm">
          Sem dados suficientes.
        </CardContent>
      </Card>
    );
  }

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(val);
  };

  return (
    <Card className="bg-surface-container-lowest border-transparent shadow-ambient rounded-xl h-[400px] flex flex-col">
      <CardHeader>
        <CardTitle className="text-lg font-heading text-primary">Top Flips (Mais Lucrativos)</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 0, right: 30, left: 40, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#eceef0" />
            <XAxis type="number" tickFormatter={formatCurrency} fontSize={12} stroke="#45474c" />
            <YAxis dataKey="name" type="category" width={100} fontSize={12} stroke="#45474c" />
            <Tooltip 
              formatter={(value: any) => [formatCurrency(Number(value)), 'Lucro']}
              cursor={{fill: '#f2f4f6'}}
              contentStyle={{ borderRadius: '12px', borderColor: '#e6e8ea', border: 'none', boxShadow: '0 20px 40px rgba(25, 28, 30, 0.04)' }}
            />
            <Bar dataKey="value" fill="#006c49" radius={[0, 4, 4, 0]} barSize={24} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
