import Link from 'next/link';
import { 
  LayoutDashboard, 
  ClipboardList, 
  Users, 
  Package, 
  Settings,
  Wrench,
  LogOut,
  Columns,
  Banknote,
  Shield
} from 'lucide-react';
import { signOutAction } from '@/app/lib/actions';
import { Button } from '../ui/button';

const menuItems = [
  { icon: LayoutDashboard, label: 'Дашборд', href: '/' },
  { icon: Columns, label: 'Доска', href: '/kanban' },
  { icon: ClipboardList, label: 'Заказы', href: '/orders' },
  { icon: Users, label: 'Клиенты', href: '/clients' },
  { icon: Package, label: 'Склад', href: '/inventory' },
  { icon: Banknote, label: 'Финансы', href: '/finance' },
  { icon: Shield, label: 'Безопасность', href: '/security' },
  { icon: Settings, label: 'Настройки', href: '/settings' },
];

export function Sidebar() {
  return (
    <div className="flex h-screen w-64 flex-col border-r bg-card text-card-foreground">
      <div className="flex h-16 items-center border-b px-6">
        <Link href="/" className="flex items-center gap-2 font-bold">
          <Wrench className="h-6 w-6 text-primary" />
          <span>Мастерская CRM</span>
        </Link>
      </div>
      <nav className="flex-1 space-y-1 p-4">
        {menuItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground"
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </Link>
        ))}
      </nav>
      <div className="border-t p-4 space-y-4">
        <form action={signOutAction}>
            <Button variant="outline" className="w-full justify-start gap-2" type="submit">
                <LogOut className="h-4 w-4" />
                Выйти
            </Button>
        </form>
        <div className="rounded-lg bg-muted p-3 text-xs">
          <p className="font-medium">Версия 1.0.0</p>
          <p className="text-muted-foreground">Система управления мастерской</p>
        </div>
      </div>
    </div>
  );
}
