import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine, Cell } from 'recharts';

export function PriceLagChart({ data }: { data: any[] }) {
  if (data.length === 0) {
    return (
      <Card className="bg-surface-container-lowest border-transparent shadow-ambient rounded-xl h-[400px] flex flex-col">
        <CardHeader>
          <CardTitle className="text-lg font-heading text-primary">Defasagem vs Custo</CardTitle>
        </CardHeader>
        <CardContent className="flex-1 flex items-center justify-center text-sm text-on-surface-variant">
          Sem dados suficientes.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-surface-container-lowest border-transparent shadow-ambient rounded-xl h-[400px] flex flex-col">
      <CardHeader>
        <CardTitle className="text-lg font-heading text-primary">Defasagem de Preço (%)</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 20, right: 20, left: 0, bottom: 20 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eceef0" />
            <XAxis dataKey="name" fontSize={12} stroke="#45474c" tick={{width: 60}} />
            <YAxis tickFormatter={(val) => `${val}%`} fontSize={12} stroke="#45474c" />
            <Tooltip 
              formatter={(value: any) => [`${Number(value).toFixed(1)}%`, 'Defasagem']}
              cursor={{fill: '#f2f4f6'}}
              contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 20px 40px rgba(25, 28, 30, 0.04)' }}
            />
            <ReferenceLine y={0} stroke="#1e293b" />
            <Bar dataKey="defasagem" radius={[4, 4, 0, 0]} barSize={32}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.defasagem >= 0 ? '#006c49' : '#330009'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
