'use client'

import { useState } from "react"
import { MoreHorizontal, Pencil, Trash } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { deleteOrder, updateOrder } from "./actions"
import { useToast } from "@/hooks/use-toast"

interface Order {
  id: number
  orderNumber: string
  price: number
  workItems: { name: string }[]
}

interface OrderActionsProps {
  order: Order
}

const updateFormSchema = z.object({
  id: z.number(),
  price: z.coerce.number().min(0, "Цена не может быть отрицательной"),
})

type FormValues = z.infer<typeof updateFormSchema>

export function OrderActions({ order }: OrderActionsProps) {
  const [openDelete, setOpenDelete] = useState(false)
  const [openEdit, setOpenEdit] = useState(false)
  const { toast } = useToast()

  const form = useForm<FormValues>({
    resolver: zodResolver(updateFormSchema) as any,
    defaultValues: {
      id: order.id,
      price: order.price,
    },
  })

  const handleDelete = async () => {
    const result = await deleteOrder(order.id)
    if (result.success) {
      toast({
        title: "Заказ удален",
        description: `Заказ ${order.orderNumber} был удален.`,
      })
    } else {
      toast({
        title: "Ошибка",
        description: "Не удалось удалить заказ.",
        variant: "destructive",
      })
    }
    setOpenDelete(false)
  }

  const handleUpdate = async (values: FormValues) => {
    try {
      await updateOrder(values)
      toast({
        title: "Заказ обновлен",
        description: `Данные заказа ${order.orderNumber} обновлены.`,
      })
      setOpenEdit(false)
    } catch {
      toast({
        title: "Ошибка",
        description: "Не удалось обновить заказ.",
        variant: "destructive",
      })
    }
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <span className="sr-only">Меню</span>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Действия</DropdownMenuLabel>
          <DropdownMenuItem onClick={() => setOpenEdit(true)}>
            <Pencil className="mr-2 h-4 w-4" />
            Редактировать
          </DropdownMenuItem>
          <DropdownMenuItem 
            onClick={() => setOpenDelete(true)}
            className="text-red-600 focus:text-red-600"
          >
            <Trash className="mr-2 h-4 w-4" />
            Удалить
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog open={openDelete} onOpenChange={setOpenDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Вы уверены?</AlertDialogTitle>
            <AlertDialogDescription>
              Это действие нельзя отменить. Заказ {order.orderNumber} будет удален навсегда.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Отмена</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
              Удалить
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={openEdit} onOpenChange={setOpenEdit}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Редактировать заказ {order.orderNumber}</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleUpdate)} className="space-y-4">
              <div className="text-sm text-muted-foreground mb-4">
                Работы: {order.workItems.map(w => w.name).join(', ')}
              </div>
              <FormField
                control={form.control}
                name="price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Общая стоимость (₽)</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full">Сохранить</Button>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </>
  )
}
