import React from 'react'
import { useDraggable } from '@dnd-kit/core'
import { Card as UICard, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Link from 'next/link'

interface Order {
  id: number
  orderNumber: string
  service: string
  client: { name: string }
  status: string
  price: number
}

interface CardProps {
  order: Order
  isOverlay?: boolean
}

export function Card({ order, isOverlay }: CardProps) {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: order.id,
  })

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
  } : undefined

  return (
    <div ref={setNodeRef} style={style} {...listeners} {...attributes} className="cursor-grab active:cursor-grabbing">
      <UICard className={`shadow-sm hover:shadow-md transition-all ${isOverlay ? 'opacity-80 rotate-2 scale-105 cursor-grabbing' : ''}`}>
        <CardHeader className="p-4 pb-2 space-y-0">
          <div className="flex justify-between items-start">
             <CardTitle className="text-sm font-medium">
               {order.orderNumber}
             </CardTitle>
             <Badge variant="secondary" className="text-xs">
                {order.price} ₽
             </Badge>
          </div>
        </CardHeader>
        <CardContent className="p-4 pt-2">
          <p className="text-sm font-medium line-clamp-2">{order.service}</p>
          <div className="mt-2 text-xs text-muted-foreground flex justify-between items-center">
             <span>{order.client.name}</span>
             <Link href={`/orders/${order.id}`} className="hover:text-primary z-10 relative" onPointerDown={(e) => e.stopPropagation()}>
               Открыть -&gt;
             </Link>
          </div>
        </CardContent>
      </UICard>
    </div>
  )
}
