import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

export function AgingPanel({ items }: { items: any[] }) {
  return (
    <Card className="bg-surface-container-lowest border-transparent shadow-ambient rounded-xl h-[400px] flex flex-col">
      <CardHeader>
        <CardTitle className="text-lg font-heading text-primary">Aging (Dias em Estoque)</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 overflow-y-auto pr-2 space-y-4">
        {items.length === 0 ? (
          <div className="text-sm text-on-surface-variant flex h-full items-center justify-center">
            Nenhum item em estoque.
          </div>
        ) : (
          items.map(item => {
            const isGreen = item.days <= 14;
            const isYellow = item.days > 14 && item.days <= 30;
            const isRed = item.days > 30;

            return (
              <div key={item.id} className="flex justify-between items-center p-3 rounded-lg bg-surface-container-low transition-colors hover:bg-surface-container">
                <div className="font-sans text-sm font-medium text-primary truncate max-w-[180px]">
                  {item.nome}
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant="outline" className={cn(
                    "border-transparent text-white",
                    isGreen && "bg-secondary",
                    isYellow && "bg-yellow-500",
                    isRed && "bg-tertiary"
                  )}>
                    {item.days} d
                  </Badge>
                </div>
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}
