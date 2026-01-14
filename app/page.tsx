import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  ClipboardList, 
  Users, 
  TrendingUp, 
  AlertCircle 
} from "lucide-react";
import prisma from "@/lib/prisma";
import Link from "next/link";

// Отключим кэширование
export const dynamic = 'force-dynamic';

async function getStats() {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  // Параллельно выполняем запросы для скорости
  const [
    activeOrdersCount,
    newClientsCount,
    revenueData,
    newOrdersCount,
    recentOrders
  ] = await Promise.all([
    // Активные заказы (не завершенные и не отмененные)
    prisma.order.count({
      where: {
        status: {
          notIn: ['DONE', 'CANCELLED']
        }
      }
    }),
    // Новые клиенты за месяц
    prisma.client.count({
      where: {
        createdAt: {
          gte: startOfMonth
        }
      }
    }),
    // Выручка за месяц (только выполненные заказы)
    prisma.order.aggregate({
      _sum: {
        price: true
      },
      where: {
        status: 'DONE',
        updatedAt: { // Считаем по дате выполнения (обновления)
          gte: startOfMonth
        }
      }
    }),
    // Новые заказы (статус NEW)
    prisma.order.count({
      where: {
        status: 'NEW'
      }
    }),
    // Последние 5 заказов
    prisma.order.findMany({
      take: 5,
      orderBy: {
        createdAt: 'desc'
      },
      include: {
        client: true,
        workItems: true
      }
    })
  ]);

  return {
    activeOrdersCount,
    newClientsCount,
    revenue: revenueData._sum.price || 0,
    newOrdersCount,
    recentOrders
  };
}

export default async function Home() {
  const stats = await getStats();

  const statCards = [
    {
      title: "Активные заказы",
      value: stats.activeOrdersCount.toString(),
      icon: ClipboardList,
      description: "Требуют выполнения",
      color: "text-blue-600"
    },
    {
      title: "Новые клиенты",
      value: stats.newClientsCount.toString(),
      icon: Users,
      description: "За этот месяц",
      color: "text-green-600"
    },
    {
      title: "Выручка",
      value: `${stats.revenue.toLocaleString('ru-RU')} ₽`,
      icon: TrendingUp,
      description: "За этот месяц",
      color: "text-orange-600"
    },
    {
      title: "Новые заявки",
      value: stats.newOrdersCount.toString(),
      icon: AlertCircle,
      description: "Ожидают обработки",
      color: "text-red-600"
    }
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Дашборд</h1>
        <p className="text-muted-foreground">Обзор активности вашей мастерской</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {stat.title}
              </CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground">
                {stat.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Последние заказы</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.recentOrders.length === 0 ? (
                <p className="text-sm text-muted-foreground">Заказов пока нет.</p>
              ) : (
                stats.recentOrders.map((order) => (
                  <div key={order.id} className="flex items-center justify-between border-b pb-2 last:border-0 last:pb-0">
                    <div className="flex flex-col gap-1">
                      <span className="font-medium">{order.client.name}</span>
                      <span className="text-xs text-muted-foreground truncate max-w-[200px]">
                        {order.workItems.map(w => w.name).join(', ')}
                      </span>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className={`text-xs px-2 py-1 rounded-full font-medium ${
                        order.status === 'DONE' ? 'bg-green-100 text-green-700' : 
                        order.status === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-700' : 
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {order.status === 'DONE' ? 'Готов' : 
                         order.status === 'IN_PROGRESS' ? 'В работе' : 'Новый'}
                      </div>
                      <span className="font-bold text-sm">{order.price} ₽</span>
                    </div>
                  </div>
                ))
              )}
            </div>
            <div className="mt-4 pt-2 border-t">
              <Link href="/orders" className="text-sm text-blue-600 hover:underline">
                Посмотреть все заказы →
              </Link>
            </div>
          </CardContent>
        </Card>
        
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Быстрые действия</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2">
            <Link href="/orders?status=NEW">
              <div className="flex items-center gap-4 rounded-md border p-3 hover:bg-accent cursor-pointer transition-colors">
                 <AlertCircle className="h-5 w-5 text-yellow-600" />
                 <div className="flex-1">
                   <p className="font-medium text-sm">Обработать новые</p>
                   <p className="text-xs text-muted-foreground">Перейти к новым заказам</p>
                 </div>
              </div>
            </Link>
            <Link href="/orders?status=DONE">
               <div className="flex items-center gap-4 rounded-md border p-3 hover:bg-accent cursor-pointer transition-colors">
                 <TrendingUp className="h-5 w-5 text-green-600" />
                 <div className="flex-1">
                   <p className="font-medium text-sm">Готовые к выдаче</p>
                   <p className="text-xs text-muted-foreground">Показать выполненные</p>
                 </div>
               </div>
            </Link>
             <Link href="/clients">
               <div className="flex items-center gap-4 rounded-md border p-3 hover:bg-accent cursor-pointer transition-colors">
                 <Users className="h-5 w-5 text-blue-600" />
                 <div className="flex-1">
                   <p className="font-medium text-sm">База клиентов</p>
                   <p className="text-xs text-muted-foreground">Найти клиента</p>
                 </div>
               </div>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
