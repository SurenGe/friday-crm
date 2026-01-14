import prisma from "@/lib/prisma";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, MessageSquare, Banknote } from "lucide-react";
import Link from "next/link";
import { StatusSelect } from "../StatusSelect";
import { ImageUpload } from "@/components/shared/ImageUpload";
import { addNote } from "../actions";
import { Input } from "@/components/ui/input";
import { revalidatePath } from "next/cache";
import { PrintButton } from "@/components/shared/PrintButton";
import { WorkItemList } from "../WorkItemList";
import { auth } from "@/auth";

export const dynamic = 'force-dynamic';

async function NoteForm({ orderId }: { orderId: number }) {
  async function submitNote(formData: FormData) {
    'use server'
    const content = formData.get('content') as string
    await addNote(orderId, content)
    revalidatePath(`/orders/${orderId}`)
  }

  return (
    <form action={submitNote} className="flex gap-2 mt-4">
      <Input name="content" placeholder="Добавить заметку..." required />
      <Button type="submit" size="sm">Отправить</Button>
    </form>
  )
}

// Повторим логику расчета комиссии для отображения в деталях
function calculateCommission(work: any) {
    if (work.department === 'CLEANING') return work.price;
    if (work.department === 'REPAIR') return work.price * 0.35;
    if (work.department === 'RESTORATION') return work.price * 0.30;
    return 0;
}

export default async function OrderDetailsPage({ params }: { params: { id: string } }) {
  const session = await auth();
  const currentUser = session?.user;
  const isAdmin = currentUser?.role === 'ADMIN';

  const orderId = parseInt(params.id);
  if (isNaN(orderId)) notFound();

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      client: true,
      workItems: {
        include: {
          master: { select: { name: true } }
        }
      },
      notes: {
        orderBy: { createdAt: 'desc' }
      },
      images: {
        orderBy: { createdAt: 'desc' }
      }
    }
  });

  if (!order) notFound();

  const photosBefore = order.images.filter(img => img.type === 'BEFORE');
  const photosAfter = order.images.filter(img => img.type === 'AFTER');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/orders">
            <Button variant="outline" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              Заказ {order.orderNumber}
              <Badge variant="secondary">{new Date(order.createdAt).toLocaleDateString()}</Badge>
            </h1>
          </div>
        </div>
        <div className="flex items-center gap-2">
           <StatusSelect orderId={order.id} initialStatus={order.status} />
           <PrintButton order={order} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Main Info */}
        <div className="md:col-span-2 space-y-6">
          <Tabs defaultValue="details">
            <TabsList>
              <TabsTrigger value="details">Работы</TabsTrigger>
              <TabsTrigger value="photos">Фотофиксация</TabsTrigger>
              <TabsTrigger value="notes">Заметки ({order.notes.length})</TabsTrigger>
            </TabsList>
            
            <TabsContent value="details" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Список работ по заказу</CardTitle>
                  <CardDescription>Отмечайте выполнение этапов для начисления зарплаты</CardDescription>
                </CardHeader>
                <CardContent>
                  <WorkItemList 
                    items={order.workItems} 
                    isAdmin={isAdmin} 
                    currentUserId={currentUser?.id ? parseInt(currentUser.id) : null} 
                  />
                  
                  <div className="mt-6 pt-6 border-t flex justify-between items-end">
                    <div>
                        <span className="text-sm text-muted-foreground uppercase tracking-wider font-semibold">Итого к оплате</span>
                        <p className="text-3xl font-bold">{order.price.toLocaleString()} ₽</p>
                    </div>
                    {isAdmin && (
                        <div className="text-right">
                             <span className="text-sm text-muted-foreground">Общий ФОТ мастера</span>
                             <p className="text-lg font-semibold text-green-600">
                                {order.workItems.reduce((sum, w) => sum + calculateCommission(w), 0).toLocaleString()} ₽
                             </p>
                        </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="photos" className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">До ремонта</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-2">
                        {photosBefore.map(img => (
                            <div key={img.id} className="relative aspect-square rounded-md overflow-hidden border">
                                <img src={img.url} alt="До" className="object-cover w-full h-full" />
                            </div>
                        ))}
                    </div>
                    <ImageUpload orderId={order.id} type="BEFORE" />
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">После ремонта</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-2">
                        {photosAfter.map(img => (
                            <div key={img.id} className="relative aspect-square rounded-md overflow-hidden border">
                                <img src={img.url} alt="После" className="object-cover w-full h-full" />
                            </div>
                        ))}
                    </div>
                    <ImageUpload orderId={order.id} type="AFTER" />
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="notes" className="space-y-4">
              <Card>
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    {order.notes.map(note => (
                      <div key={note.id} className="flex gap-3 text-sm border-b pb-3 last:border-0">
                        <MessageSquare className="h-4 w-4 text-muted-foreground mt-1" />
                        <div>
                          <p>{note.content}</p>
                          <span className="text-xs text-muted-foreground">
                            {new Date(note.createdAt).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    ))}
                    {order.notes.length === 0 && <p className="text-muted-foreground text-sm">Нет заметок</p>}
                  </div>
                  <NoteForm orderId={order.id} />
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Client Info Sidebar */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Клиент</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <span className="text-sm text-muted-foreground">Имя</span>
                <Link href={`/clients/${order.client.id}`} className="block font-medium text-blue-600 hover:underline">
                    {order.client.name}
                </Link>
              </div>
              <Separator />
              <div>
                <span className="text-sm text-muted-foreground">Телефон</span>
                <p className="font-medium">{order.client.phone}</p>
              </div>
            </CardContent>
          </Card>

          {/* Master Summary Card (If not admin, show only for this master) */}
          <Card className="bg-green-50/30 border-green-200">
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <Banknote className="h-4 w-4 text-green-600" />
                Мои начисления
              </CardTitle>
            </CardHeader>
            <CardContent>
               {(() => {
                 const myWorks = order.workItems.filter(w => w.masterId === (currentUser?.id ? parseInt(currentUser.id) : null));
                 const earned = myWorks.filter(w => w.status === 'DONE').reduce((sum, w) => sum + calculateCommission(w), 0);
                 const pending = myWorks.filter(w => w.status !== 'DONE').reduce((sum, w) => sum + calculateCommission(w), 0);
                 
                 return (
                   <div className="space-y-2">
                     <div className="flex justify-between items-end">
                       <span className="text-xs text-muted-foreground">Заработано</span>
                       <span className="text-lg font-bold text-green-700">{earned} ₽</span>
                     </div>
                     <div className="flex justify-between items-end">
                       <span className="text-xs text-muted-foreground">В ожидании</span>
                       <span className="text-sm font-medium">{pending} ₽</span>
                     </div>
                   </div>
                 )
               })()}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
