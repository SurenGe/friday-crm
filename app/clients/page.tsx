import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import prisma from "@/lib/prisma";
import { SearchInput } from "@/components/shared/SearchInput";
import { PaginationControls } from "@/components/shared/PaginationControls";
import { Prisma } from "@prisma/client";
import Link from "next/link";

export const dynamic = 'force-dynamic';

export default async function ClientsPage({
  searchParams,
}: {
  searchParams?: {
    query?: string;
    page?: string;
  };
}) {
  const query = searchParams?.query || "";
  const page = Number(searchParams?.page) || 1;
  const pageSize = 10;

  const where: Prisma.ClientWhereInput = query ? {
    OR: [
      { name: { contains: query } },
      { phone: { contains: query } },
      { email: { contains: query } },
    ],
  } : {};

  const totalCount = await prisma.client.count({ where });
  const totalPages = Math.ceil(totalCount / pageSize);

  const clients = await prisma.client.findMany({
    where,
    include: {
      _count: {
        select: { orders: true }
      }
    },
    orderBy: {
      createdAt: 'desc'
    },
    skip: (page - 1) * pageSize,
    take: pageSize,
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Клиенты</h1>
        <p className="text-muted-foreground">База клиентов вашей мастерской</p>
      </div>

      <div className="flex items-center gap-4 max-w-md">
        <SearchInput />
      </div>

      <div className="rounded-md border bg-card text-card-foreground">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[50px]">ID</TableHead>
              <TableHead>Имя</TableHead>
              <TableHead>Телефон</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Заказов</TableHead>
              <TableHead>Дата регистрации</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {clients.map((client) => (
              <TableRow key={client.id}>
                <TableCell className="font-medium text-muted-foreground">#{client.id}</TableCell>
                <TableCell className="font-medium">
                  <Link href={`/clients/${client.id}`} className="hover:underline text-blue-600">
                    {client.name}
                  </Link>
                </TableCell>
                <TableCell>{client.phone}</TableCell>
                <TableCell>{client.email || '-'}</TableCell>
                <TableCell>
                  <span className="inline-flex items-center rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground">
                    {client._count.orders}
                  </span>
                </TableCell>
                <TableCell>{new Date(client.createdAt).toLocaleDateString('ru-RU')}</TableCell>
              </TableRow>
            ))}
            {clients.length === 0 && (
               <TableRow>
                 <TableCell colSpan={6} className="h-24 text-center">
                   {query ? 'Клиенты не найдены' : 'Нет клиентов'}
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