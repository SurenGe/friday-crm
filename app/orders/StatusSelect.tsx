'use client'

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { updateOrderStatus } from "./actions"
import { useToast } from "@/hooks/use-toast"
import { useState } from "react"

interface StatusSelectProps {
  orderId: number
  initialStatus: string
}

const statuses = [
  { value: "NEW", label: "Новый", color: "text-yellow-700 bg-yellow-100" },
  { value: "IN_PROGRESS", label: "В работе", color: "text-blue-700 bg-blue-100" },
  { value: "DONE", label: "Готов", color: "text-green-700 bg-green-100" },
  { value: "CANCELLED", label: "Отменен", color: "text-red-700 bg-red-100" },
]

export function StatusSelect({ orderId, initialStatus }: StatusSelectProps) {
  const [status, setStatus] = useState(initialStatus)
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)

  const handleValueChange = async (newStatus: string) => {
    setLoading(true)
    // Оптимистичное обновление UI
    const prevStatus = status
    setStatus(newStatus)

    try {
      await updateOrderStatus(orderId, newStatus)
      toast({
        title: "Статус обновлен",
        description: `Новый статус: ${statuses.find(s => s.value === newStatus)?.label}`,
      })
    } catch {
      setStatus(prevStatus) // Откат при ошибке
      toast({
        title: "Ошибка",
        description: "Не удалось обновить статус",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const currentStatusObj = statuses.find(s => s.value === status) || statuses[0]

  return (
    <Select value={status} onValueChange={handleValueChange} disabled={loading}>
      <SelectTrigger className={`w-[130px] h-8 text-xs font-medium border-0 focus:ring-0 focus:ring-offset-0 ${currentStatusObj.color}`}>
        <SelectValue>{currentStatusObj.label}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        {statuses.map((s) => (
          <SelectItem key={s.value} value={s.value}>
            {s.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
