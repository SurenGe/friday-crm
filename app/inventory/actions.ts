'use server'

import prisma from "@/lib/prisma"
import { revalidatePath } from "next/cache"
import { z } from "zod"

const productSchema = z.object({
  name: z.string().min(2, "Название слишком короткое"),
  sku: z.string().optional(),
  quantity: z.coerce.number().min(0),
  unit: z.string().default("шт"),
  price: z.coerce.number().min(0),
})

export async function createProduct(data: z.infer<typeof productSchema>) {
  const validated = productSchema.parse(data)
  
  await prisma.product.create({
    data: validated
  })
  
  revalidatePath('/inventory')
  return { success: true }
}

export async function updateQuantity(id: number, delta: number) {
  const product = await prisma.product.findUnique({ where: { id } })
  if (!product) throw new Error("Product not found")
  
  await prisma.product.update({
    where: { id },
    data: {
      quantity: Math.max(0, product.quantity + delta)
    }
  })
  
  revalidatePath('/inventory')
  return { success: true }
}

export async function deleteProduct(id: number) {
  await prisma.product.delete({ where: { id } })
  revalidatePath('/inventory')
  return { success: true }
}
