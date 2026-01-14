import prisma from "@/lib/prisma";
import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Package, Wrench, CreditCard } from "lucide-react";

export const dynamic = 'force-dynamic';

export default async function PublicStatusPage({ params }: { params: { token: string } }) {
  const token = params.token;

  // Ищем заказ по ТОКЕНУ, а не ID
  const order = await prisma.order.findUnique({
    where: { publicToken: token },
    select: {
      orderNumber: true,
      status: true,
      service: true,
      price: true,
      paymentStatus: true, // Показываем статус оплаты
      createdAt: true,
      updatedAt: true,
      images: {
        where: { type: 'AFTER' },
        select: { url: true }
      }
    }
  });

  if (!order) notFound();

  const steps = [
    { status: 'NEW', label: 'Принят', icon: Package },
    { status: 'IN_PROGRESS', label: 'В работе', icon: Wrench },
    { status: 'DONE', label: 'Готов', icon: CheckCircle2 },
  ];

  const currentStepIndex = steps.findIndex(s => s.status === order.status);
  const safeIndex = currentStepIndex === -1 ? 0 : currentStepIndex;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="text-center border-b bg-white rounded-t-xl pb-6">
          <div className="mx-auto w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
            <Package className="h-6 w-6 text-primary" />
          </div>
          <CardTitle className="text-2xl font-bold">Заказ {order.orderNumber}</CardTitle>
          <p className="text-muted-foreground text-sm">
            от {new Date(order.createdAt).toLocaleDateString('ru-RU')}
          </p>
        </CardHeader>
        <CardContent className="pt-6 space-y-8">
          
          {/* Статус Бар */}
          <div className="relative">
             <div className="absolute left-0 top-1/2 w-full h-1 bg-gray-200 -z-10 rounded"></div>
             <div 
               className="absolute left-0 top-1/2 h-1 bg-green-500 -z-10 rounded transition-all duration-500"
               style={{ width: `${(safeIndex / (steps.length - 1)) * 100}%` }}
             ></div>
             
             <div className="flex justify-between">
               {steps.map((step, index) => {
                 const isActive = index <= safeIndex;
                 const isCurrent = index === safeIndex;
                 return (
                   <div key={step.status} className="flex flex-col items-center gap-2 bg-white px-1">
                     <div className={`
                       w-8 h-8 rounded-full flex items-center justify-center border-2 transition-colors
                       ${isActive ? 'bg-green-500 border-green-500 text-white' : 'bg-white border-gray-300 text-gray-300'}
                     `}>
                       <step.icon className="h-4 w-4" />
                     </div>
                     <span className={`text-xs font-medium ${isCurrent ? 'text-black' : 'text-muted-foreground'}`}>
                       {step.label}
                     </span>
                   </div>
                 )
               })}
             </div>
          </div>

          {/* Инфо и Оплата */}
          <div className="bg-muted/50 rounded-lg p-4 space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Услуга:</span>
              <span className="font-medium text-right">{order.service}</span>
            </div>
            <div className="flex justify-between items-center border-t pt-2">
              <span className="text-sm text-muted-foreground">Стоимость:</span>
              <span className="font-bold text-lg">{order.price.toLocaleString()} ₽</span>
            </div>
            <div className="flex justify-between items-center">
               <span className="text-sm text-muted-foreground flex items-center gap-1">
                 <CreditCard className="h-3 w-3" /> Оплата:
               </span>
               <Badge variant={order.paymentStatus === 'PAID' ? 'default' : 'destructive'}>
                 {order.paymentStatus === 'PAID' ? 'Оплачено' : 'Не оплачено'}
               </Badge>
            </div>
          </div>

          {/* Фото результата */}
          {order.status === 'DONE' && order.images.length > 0 && (
            <div>
              <h3 className="text-sm font-medium mb-3">Результат работы</h3>
              <div className="rounded-lg overflow-hidden border">
                <img src={order.images[0].url} alt="Готово" className="w-full h-auto object-cover" />
              </div>
            </div>
          )}
          
        </CardContent>
      </Card>
      
      <p className="mt-8 text-xs text-muted-foreground">
        Мастерская по ремонту обуви
      </p>
    </div>
  );
}