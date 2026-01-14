import React from 'react'
import { useDroppable } from '@dnd-kit/core'
import { Card } from './Card'

interface Order {
  id: number
  orderNumber: string
  service: string
  client: { name: string }
  status: string
  price: number
}

interface ColumnProps {
  id: string
  title: string
  orders: Order[]
}

export function Column({ id, title, orders }: ColumnProps) {
  const { setNodeRef } = useDroppable({
    id: id,
  })

  return (
    <div
      ref={setNodeRef}
      className="flex h-full w-[350px] min-w-[350px] flex-col rounded-xl bg-muted/50 border"
    >
      <div className="p-4 font-semibold text-lg flex justify-between items-center">
        {title}
        <span className="text-xs bg-muted-foreground/20 px-2 py-1 rounded-full">
            {orders.length}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4 overflow-y-auto">
        {orders.map((order) => (
          <Card key={order.id} order={order} />
        ))}
      </div>
    </div>
  )
}
