import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import prisma from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";

// Функция расчета зарплаты за конкретную работу
function calculateWorkCommission(work: any) {
  // Для химчистки цена этапа (100/150) уже указана в work.price при создании
  if (work.department === 'CLEANING') {
    return work.price; 
  }
  // Для обувщиков - 35% от стоимости их работы
  if (work.department === 'REPAIR') {
    return work.price * 0.35;
  }
  // Для реставрации - 30% от стоимости их работы
  if (work.department === 'RESTORATION') {
    return work.price * 0.30;
  }
  return 0;
}

export default async function FinancePage() {
  const masters = await prisma.user.findMany({
    where: { role: 'MASTER' },
    include: {
      workItems: {
        where: { status: 'DONE' }, // Считаем только за выполненные РАБОТЫ
        include: {
          order: true
        }
      }
    }
  });

  const mastersStats = masters.map(master => {
    const totalEarned = master.workItems.reduce((sum, work) => sum + calculateWorkCommission(work), 0);
    return {
      id: master.id,
      name: master.name,
      workCount: master.workItems.length,
      totalEarned
    };
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Финансы и Зарплаты</h1>
        <p className="text-muted-foreground">Начисления мастерам за выполненные этапы работ</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {mastersStats.map((stat) => (
          <Card key={stat.id}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">{stat.name}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.totalEarned.toLocaleString()} ₽</div>
              <p className="text-xs text-muted-foreground">Выполнено этапов: {stat.workCount}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Детализация по выполненным этапам</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Заказ</TableHead>
                <TableHead>Работа</TableHead>
                <TableHead>Отдел</TableHead>
                <TableHead>Мастер</TableHead>
                <TableHead>Цена этапа</TableHead>
                <TableHead>Зарплата</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {masters.flatMap(m => m.workItems).map((work) => {
                const commission = calculateWorkCommission(work);
                return (
                  <TableRow key={work.id}>
                    <TableCell className="font-medium">{work.order.orderNumber}</TableCell>
                    <TableCell>{work.name}</TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {work.department === 'REPAIR' ? 'Ремонт (35%)' : 
                         work.department === 'RESTORATION' ? 'Реставрация (30%)' : 'Химчистка'}
                      </Badge>
                    </TableCell>
                    <TableCell>{masters.find(m => m.id === work.masterId)?.name}</TableCell>
                    <TableCell>{work.price} ₽</TableCell>
                    <TableCell className="font-bold text-green-600">+{commission} ₽</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
