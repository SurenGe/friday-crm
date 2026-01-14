import LoginForm from './login-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Wrench } from 'lucide-react';
 
export default function LoginPage() {
  return (
    <main className="flex items-center justify-center md:h-screen">
      <Card className="w-full max-w-sm">
        <CardHeader className="flex flex-col items-center gap-2 text-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Wrench className="h-6 w-6" />
            </div>
            <CardTitle className="text-2xl">Вход в систему</CardTitle>
            <CardDescription>
                Введите email и пароль для доступа к CRM
            </CardDescription>
        </CardHeader>
        <CardContent>
            <LoginForm />
        </CardContent>
      </Card>
    </main>
  );
}
