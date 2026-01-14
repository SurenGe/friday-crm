import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Plus, Minus, Package, Trash } from "lucide-react";
import prisma from "@/lib/prisma";
import { AddProductForm } from "./AddProductForm";
import { updateQuantity, deleteProduct } from "./actions";

export const dynamic = 'force-dynamic';

export default async function InventoryPage() {
  const products = await prisma.product.findMany({
    orderBy: { name: 'asc' }
  });

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Склад</h1>
          <p className="text-muted-foreground">Учет материалов и расходников</p>
        </div>
        <AddProductForm />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-lg border bg-card p-4 flex items-center gap-4">
          <div className="p-3 bg-blue-100 rounded-full">
            <Package className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Всего позиций</p>
            <p className="text-2xl font-bold">{products.length}</p>
          </div>
        </div>
        <div className="rounded-lg border bg-card p-4 flex items-center gap-4">
          <div className="p-3 bg-yellow-100 rounded-full">
            <Minus className="h-6 w-6 text-yellow-600" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Заканчиваются</p>
            <p className="text-2xl font-bold text-yellow-600">
                {products.filter(p => p.quantity < 5).length}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-md border bg-card text-card-foreground">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Наименование</TableHead>
              <TableHead>Артикул</TableHead>
              <TableHead className="text-center">Наличие</TableHead>
              <TableHead>Цена закупки</TableHead>
              <TableHead className="text-right">Действия</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.map((product) => (
              <TableRow key={product.id}>
                <TableCell className="font-medium">{product.name}</TableCell>
                <TableCell className="text-muted-foreground">{product.sku || '-'}</TableCell>
                <TableCell>
                  <div className="flex items-center justify-center gap-3">
                    <form action={async () => { 'use server'; await updateQuantity(product.id, -1); }}>
                        <Button size="icon" variant="outline" className="h-7 w-7"><Minus className="h-3 w-3" /></Button>
                    </form>
                    <span className={`w-12 text-center font-bold ${product.quantity < 5 ? 'text-red-600' : ''}`}>
                      {product.quantity} {product.unit}
                    </span>
                    <form action={async () => { 'use server'; await updateQuantity(product.id, 1); }}>
                        <Button size="icon" variant="outline" className="h-7 w-7"><Plus className="h-3 w-3" /></Button>
                    </form>
                  </div>
                </TableCell>
                <TableCell>{product.price.toLocaleString()} ₽</TableCell>
                <TableCell className="text-right">
                  <form action={async () => { 'use server'; await deleteProduct(product.id); }}>
                    <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-700">
                        <Trash className="h-4 w-4" />
                    </Button>
                  </form>
                </TableCell>
              </TableRow>
            ))}
            {products.length === 0 && (
               <TableRow>
                 <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                   Склад пуст. Добавьте первый товар.
                 </TableCell>
               </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
