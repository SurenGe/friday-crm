'use client'

import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"

interface PaginationControlsProps {
  hasNextPage: boolean
  hasPrevPage: boolean
  totalPages: number
}

export function PaginationControls({
  hasNextPage,
  hasPrevPage,
  totalPages,
}: PaginationControlsProps) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const page = searchParams.get('page') ?? '1'

  return (
    <div className="flex items-center gap-2">
      <Button
        variant="outline"
        size="sm"
        disabled={!hasPrevPage}
        onClick={() => {
          const params = new URLSearchParams(searchParams)
          params.set('page', (Number(page) - 1).toString())
          router.push(`?${params.toString()}`)
        }}
      >
        <ChevronLeft className="h-4 w-4" />
        Назад
      </Button>

      <div className="text-sm font-medium">
        Стр. {page} из {totalPages}
      </div>

      <Button
        variant="outline"
        size="sm"
        disabled={!hasNextPage}
        onClick={() => {
          const params = new URLSearchParams(searchParams)
          params.set('page', (Number(page) + 1).toString())
          router.push(`?${params.toString()}`)
        }}
      >
        Вперед
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  )
}
