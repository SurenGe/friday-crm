import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import prisma from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { Camera, ShieldCheck, Eye } from "lucide-react";

export default async function SecurityPage() {
  const cameras = await prisma.ipCamera.findMany();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Безопасность и Глаза</h1>
          <p className="text-muted-foreground">Управление камерами и визуальным мониторингом Пятницы</p>
        </div>
        <Badge variant="secondary" className="gap-2 px-3 py-1">
          <ShieldCheck className="h-4 w-4 text-green-600" />
          Система ПЯТНИЦА: Активна
        </Badge>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-slate-900 text-white border-cyan-500/30">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium uppercase text-cyan-400">Камер в сети</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{cameras.filter(c => c.isActive).length}</div>
          </CardContent>
        </Card>
        {/* Можно добавить другие метрики: Инциденты за день, и т.д. */}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Camera className="h-5 w-5" />
            Список подключенных камер
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Название</TableHead>
                <TableHead>Тип потока</TableHead>
                <TableHead>Статус</TableHead>
                <TableHead className="text-right">Действие</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {cameras.map((camera) => (
                <TableRow key={camera.id}>
                  <TableCell className="font-medium">{camera.name}</TableCell>
                  <TableCell className="text-xs text-muted-foreground font-mono truncate max-w-[200px]">
                    {camera.url}
                  </TableCell>
                  <TableCell>
                    <Badge variant={camera.isActive ? "default" : "destructive"}>
                      {camera.isActive ? "ONLINE" : "OFFLINE"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <button className="text-cyan-600 hover:text-cyan-700 flex items-center gap-1 ml-auto text-sm">
                      <Eye className="h-4 w-4" /> Посмотреть
                    </button>
                  </TableCell>
                </TableRow>
              ))}
              {cameras.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-10 text-muted-foreground">
                    Камеры еще не добавлены. Попросите Пятницу подключить новую камеру.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
