'use client';
 
import { useFormState, useFormStatus } from 'react-dom';
import { authenticate } from '@/app/lib/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function LoginForm() {
  const [errorMessage, dispatch] = useFormState(authenticate, undefined);
 
  return (
    <form action={dispatch} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input 
          id="email" 
          type="email" 
          name="email" 
          placeholder="admin@example.com" 
          required 
        />
      </div>
      <div className="space-y-2">
         <Label htmlFor="password">Пароль</Label>
         <Input 
           id="password" 
           type="password" 
           name="password" 
           placeholder="******" 
           required 
           minLength={6}
         />
      </div>
      <div className="text-sm text-red-500">
        {errorMessage && <p>{errorMessage}</p>}
      </div>
      <LoginButton />
    </form>
  );
}
 
function LoginButton() {
  const { pending } = useFormStatus();
 
  return (
    <Button className="w-full" disabled={pending}>
      {pending ? 'Вход...' : 'Войти'}
    </Button>
  );
}
