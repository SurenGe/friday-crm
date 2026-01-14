import { NextRequest, NextResponse } from "next/server";
import { writeFile } from "fs/promises";
import { join } from "path";
import prisma from "@/lib/prisma";

export async function POST(request: NextRequest) {
  const data = await request.formData();
  const file: File | null = data.get("file") as unknown as File;
  const orderId = data.get("orderId") as string;
  const type = data.get("type") as string || "BEFORE";

  if (!file) {
    return NextResponse.json({ success: false, error: "No file uploaded" }, { status: 400 });
  }

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  // Генерируем уникальное имя файла
  const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
  const filename = `${uniqueSuffix}-${file.name.replace(/\s/g, '-')}`;
  const path = join(process.cwd(), "public/uploads", filename);

  // Сохраняем файл на диск
  await writeFile(path, buffer);
  
  // Путь для доступа из браузера
  const publicUrl = `/uploads/${filename}`;

  // Сохраняем запись в БД
  if (orderId) {
      await prisma.image.create({
          data: {
              url: publicUrl,
              type: type,
              orderId: parseInt(orderId)
          }
      });
  }

  return NextResponse.json({ success: true, url: publicUrl });
}
