'use client'

import { useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Plus, Trash2 } from 'lucide-react'
import { createOrder } from './actions'
import { useToast } from '@/hooks/use-toast'
import { useEffect } from 'react'

const formSchema = z.object({
  customerName: z.string().min(2, "Имя должно быть не менее 2 символов"),
  customerPhone: z.string().min(10, "Введите корректный номер телефона"),
  price: z.coerce.number().min(0),
  workItems: z.array(z.object({
    name: z.string().min(2, "Укажите название работы"),
    department: z.string(),
    price: z.coerce.number().min(0),
  })).min(1, "Добавьте хотя бы одну работу"),
})

type FormValues = z.infer<typeof formSchema>

export function CreateOrderForm() {
  const [open, setOpen] = useState(false)
  const { toast } = useToast()
  
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema) as any,
    defaultValues: {
      customerName: "",
      customerPhone: "",
      price: 0,
      workItems: [{ name: "", department: "REPAIR", price: 0 }],
    },
  })

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "workItems",
  })

  // Автоматический расчет общей стоимости при изменении цен работ
  const watchedWorkItems = form.watch("workItems")
  useEffect(() => {
    const total = watchedWorkItems.reduce((sum, item) => sum + (Number(item.price) || 0), 0)
    form.setValue("price", total)
  }, [watchedWorkItems, form])

  async function onSubmit(values: FormValues) {
    try {
      await createOrder(values)
      toast({
        title: "Заказ создан",
        description: `Заказ для ${values.customerName} успешно добавлен.`,
      })
      setOpen(false)
      form.reset()
    } catch {
      toast({
        title: "Ошибка",
        description: "He удалось создать заказ.",
        variant: "destructive",
      })
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="flex items-center gap-2">
          <Plus className="h-4 w-4" /> Новый заказ
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Создать новый заказ</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="customerName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Клиент</FormLabel>
                    <FormControl>
                      <Input placeholder="Имя" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="customerPhone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Телефон</FormLabel>
                    <FormControl>
                      <Input placeholder="+7..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <FormLabel>Список работ</FormLabel>
                <Button 
                  type="button" 
                  variant="outline" 
                  size="sm" 
                  onClick={() => append({ name: "", department: "REPAIR", price: 0 })}
                >
                  <Plus className="h-3 w-3 mr-1" /> Добавить работу
                </Button>
              </div>
              
              {fields.map((field, index) => (
                <div key={field.id} className="p-4 border rounded-lg space-y-3 bg-muted/30 relative">
                  {fields.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute top-2 right-2 text-destructive"
                      onClick={() => remove(index)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                  
                  <FormField
                    control={form.control}
                    name={`workItems.${index}.name`}
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Input placeholder="Название работы (напр. Прошивка)" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-2 gap-3">
                    <FormField
                      control={form.control}
                      name={`workItems.${index}.department`}
                      render={({ field }) => (
                        <FormItem>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Отдел" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="REPAIR">Ремонт (35%)</SelectItem>
                              <SelectItem value="RESTORATION">Реставрация (30%)</SelectItem>
                              <SelectItem value="CLEANING">Химчистка</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name={`workItems.${index}.price`}
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Input type="number" placeholder="Цена" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t flex justify-between items-center">
              <div>
                <span className="text-sm text-muted-foreground uppercase">Итого</span>
                <p className="text-2xl font-bold">{form.watch("price")} ₽</p>
              </div>
              <Button type="submit" size="lg">Создать заказ</Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
