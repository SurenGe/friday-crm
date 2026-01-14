import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import prisma from "@/lib/prisma";
import { CreateOrderForm } from "./CreateOrderForm";
import { StatusSelect } from "./StatusSelect";
import { SearchInput } from "@/components/shared/SearchInput";
import { StatusFilter } from "@/components/shared/StatusFilter";
import { PaginationControls } from "@/components/shared/PaginationControls";
import { OrderActions } from "./OrderActions";
import { Prisma } from "@prisma/client";
import Link from "next/link";

export const dynamic = 'force-dynamic';

export default async function OrdersPage({
  searchParams,
}: {
  searchParams?: {
    query?: string;
    status?: string;
    page?: string;
  };
}) {
  const query = searchParams?.query || "";
  const status = searchParams?.status;
  const page = Number(searchParams?.page) || 1;
  const pageSize = 10;

  // Формируем условия поиска
  const where: Prisma.OrderWhereInput = {
    AND: [
      query ? {
        OR: [
          { orderNumber: { contains: query } },
          { client: { name: { contains: query } } },
          { client: { phone: { contains: query } } },
        ],
      } : {},
      status && status !== 'ALL' ? { status } : {},
    ]
  };

  // Получаем общее количество для пагинации
  const totalCount = await prisma.order.count({ where });
  const totalPages = Math.ceil(totalCount / pageSize);

  const orders = await prisma.order.findMany({
    where,
    include: {
      client: true,
      workItems: true
    },
    orderBy: {
      createdAt: 'desc'
    },
    skip: (page - 1) * pageSize,
    take: pageSize,
  });

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Заказы</h1>
          <p className="text-muted-foreground">Управление всеми заказами мастерской</p>
        </div>
        <CreateOrderForm />
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 items-center gap-4">
          <SearchInput />
          <StatusFilter />
        </div>
      </div>

      <div className="rounded-md border bg-card text-card-foreground">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[100px]">ID</TableHead>
              <TableHead>Клиент</TableHead>
              <TableHead>Работы</TableHead>
              <TableHead>Статус</TableHead>
              <TableHead>Дата</TableHead>
              <TableHead className="text-right">Цена</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.map((order) => (
              <TableRow key={order.id}>
                <TableCell className="font-medium">
                  <Link href={`/orders/${order.id}`} className="hover:underline text-blue-600">
                    {order.orderNumber}
                  </Link>
                </TableCell>
                <TableCell>
                  <div className="flex flex-col">
                    <span>{order.client.name}</span>
                    <span className="text-xs text-muted-foreground">{order.client.phone}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="max-w-[300px] truncate">
                    {order.workItems.map(w => w.name).join(', ') || 'Нет работ'}
                  </div>
                </TableCell>
                <TableCell>
                  <StatusSelect orderId={order.id} initialStatus={order.status} />
                </TableCell>
                <TableCell>{new Date(order.createdAt).toLocaleDateString('ru-RU')}</TableCell>
                <TableCell className="text-right">{order.price.toLocaleString('ru-RU')} ₽</TableCell>
                <TableCell>
                  <OrderActions order={order} />
                </TableCell>
              </TableRow>
            ))}
            {orders.length === 0 && (
               <TableRow>
                 <TableCell colSpan={7} className="h-24 text-center">
                   {query || status ? 'Заказы не найдены' : 'Нет заказов'}
                 </TableCell>
               </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center">
          <PaginationControls
            hasNextPage={page < totalPages}
            hasPrevPage={page > 1}
            totalPages={totalPages}
          />
        </div>
      )}
    </div>
  );
}