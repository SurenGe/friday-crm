'use client';

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { updateWorkItemStatus } from "@/app/orders/actions";
import { CheckCircle2, Circle } from "lucide-react";
import { useTransition } from "react";

interface WorkItem {
  id: number;
  name: string;
  department: string;
  status: string;
  price: number;
  masterId: number | null;
  master?: { name: string | null } | null;
}

export function WorkItemList({ 
  items, 
  isAdmin, 
  currentUserId 
}: { 
  items: WorkItem[], 
  isAdmin: boolean,
  currentUserId: number | null
}) {
  const [isPending, startTransition] = useTransition();

  const handleToggle = (id: number, currentStatus: string) => {
    const newStatus = currentStatus === 'DONE' ? 'PENDING' : 'DONE';
    startTransition(async () => {
      await updateWorkItemStatus(id, newStatus);
    });
  };

  return (
    <div className="space-y-4">
      {items.map((item) => {
        const canEdit = isAdmin || item.masterId === currentUserId;
        const isDone = item.status === 'DONE';

        return (
          <div 
            key={item.id} 
            className={`flex items-center justify-between p-4 rounded-lg border transition-colors ${
              isDone ? 'bg-green-50/50 border-green-200' : 'bg-background'
            }`}
          >
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <span className={`font-semibold ${isDone ? 'text-green-700' : ''}`}>
                  {item.name}
                </span>
                <Badge variant="outline" className="text-[10px] uppercase">
                  {item.department === 'REPAIR' ? 'Ремонт' : 
                   item.department === 'RESTORATION' ? 'Реставрация' : 'Химчистка'}
                </Badge>
              </div>
              <div className="text-xs text-muted-foreground flex gap-2">
                <span>Мастер: {item.master?.name || 'Не назначен'}</span>
                <span>•</span>
                <span>Цена: {item.price} ₽</span>
              </div>
            </div>

            <Button
              variant={isDone ? "default" : "outline"}
              size="sm"
              className={`gap-2 ${isDone ? 'bg-green-600 hover:bg-green-700' : ''}`}
              disabled={!canEdit || isPending}
              onClick={() => handleToggle(item.id, item.status)}
            >
              {isDone ? (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Готово
                </>
              ) : (
                <>
                  <Circle className="h-4 w-4" />
                  Выполнить
                </>
              )}
            </Button>
          </div>
        );
      })}
    </div>
  );
}
