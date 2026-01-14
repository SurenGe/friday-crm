'use client'

import { useRef } from "react"
import { useReactToPrint } from "react-to-print"
import { Button } from "@/components/ui/button"
import { Printer } from "lucide-react"
import { Receipt } from "./Receipt"

interface PrintButtonProps {
  order: {
    id: number;
    orderNumber: string;
    publicToken: string;
    createdAt: Date;
    service: string;
    price: number;
    client: {
      name: string;
      phone: string;
    };
  };
}

export function PrintButton({ order }: PrintButtonProps) {
  const componentRef = useRef<HTMLDivElement>(null)

  const handlePrint = useReactToPrint({
    contentRef: componentRef, // обновленный синтаксис для новых версий
    documentTitle: `Check-${order.orderNumber}`,
  })

  return (
    <>
      <Button variant="outline" size="icon" onClick={() => handlePrint()}>
        <Printer className="h-4 w-4" />
      </Button>
      
      {/* Скрытый блок для печати */}
      <div className="hidden">
        <div ref={componentRef}>
             <Receipt order={order} />
        </div>
      </div>
    </>
  )
}
