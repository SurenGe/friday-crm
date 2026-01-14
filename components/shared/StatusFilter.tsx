'use client'

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useSearchParams, usePathname, useRouter } from "next/navigation"

export function StatusFilter() {
  const searchParams = useSearchParams()
  const pathname = usePathname()
  const { replace } = useRouter()

  const currentStatus = searchParams.get('status') || "ALL"

  const handleStatusChange = (status: string) => {
    const params = new URLSearchParams(searchParams)
    if (status && status !== "ALL") {
      params.set('status', status)
    } else {
      params.delete('status')
    }
    replace(`${pathname}?${params.toString()}`)
  }

  return (
    <Select value={currentStatus} onValueChange={handleStatusChange}>
      <SelectTrigger className="w-[180px]">
        <SelectValue placeholder="Статус" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="ALL">Все статусы</SelectItem>
        <SelectItem value="NEW">Новый</SelectItem>
        <SelectItem value="IN_PROGRESS">В работе</SelectItem>
        <SelectItem value="DONE">Готов</SelectItem>
        <SelectItem value="CANCELLED">Отменен</SelectItem>
      </SelectContent>
    </Select>
  )
}
