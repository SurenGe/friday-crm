'use client'

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Loader2, Upload } from "lucide-react"
import { useRouter } from "next/navigation"

interface ImageUploadProps {
  orderId: number
  type: "BEFORE" | "AFTER"
  onUpload?: () => void
}

export function ImageUpload({ orderId, type, onUpload }: ImageUploadProps) {
  const [uploading, setUploading] = useState(false)
  const router = useRouter()

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    const formData = new FormData()
    formData.append("file", file)
    formData.append("orderId", orderId.toString())
    formData.append("type", type)

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      })

      if (!res.ok) throw new Error("Upload failed")

      router.refresh()
      if (onUpload) onUpload()
    } catch (error) {
      console.error(error)
      alert("Ошибка загрузки файла")
    } finally {
      setUploading(false)
      // Очистка input
      e.target.value = ""
    }
  }

  return (
    <div className="grid w-full max-w-sm items-center gap-1.5">
      <Label htmlFor={`picture-${type}`} className="cursor-pointer">
        <div className="flex items-center gap-2 rounded-md border border-dashed p-4 hover:bg-accent transition-colors">
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            <span className="text-sm text-muted-foreground">
                {uploading ? "Загрузка..." : `Добавить фото (${type === 'BEFORE' ? 'До' : 'После'})`}
            </span>
        </div>
      </Label>
      <Input 
        id={`picture-${type}`} 
        type="file" 
        accept="image/*" 
        className="hidden" 
        onChange={handleFileChange}
        disabled={uploading}
      />
    </div>
  )
}
