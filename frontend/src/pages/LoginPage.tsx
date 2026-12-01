import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import Input from '../components/common/Input';
import Button from '../components/common/Button';

const loginSchema = z.object({
  phone: z.string().min(1, 'Введите телефон'),
  password: z.string().min(1, 'Введите пароль'),
});

const registerSchema = z.object({
  name: z.string().min(1, 'Введите имя'),
  phone: z.string().min(1, 'Введите номер телефона'),
  password: z.string().min(6, 'Пароль должен быть минимум 6 символов'),
  confirmPassword: z.string().min(6, 'Повторите пароль'),
}).refine(data => data.password === data.confirmPassword, {
  message: 'Пароли не совпадают',
  path: ['confirmPassword'],
});

export default function LoginPage() {
  const [mode, setMode] = useState<'choice' | 'login' | 'register'>('choice');
  const [isLoading, setIsLoading] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const loginForm = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { phone: '', password: '' }
  });

  const registerForm = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', phone: '', password: '', confirmPassword: '' }
  });

  const handleLogin = async (data: any) => {
    setIsLoading(true);
    try {
      await login(data.phone, data.password);
      navigate('/');
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || 'Ошибка при входе';
      const supportPhone = error.response?.data?.supportPhone;
      
      if (supportPhone) {
        toast.error(`${errorMessage}\nТелефон поддержки: ${supportPhone}`);
      } else {
        toast.error(errorMessage);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (data: any) => {
    setIsLoading(true);
    try {
      await register(data);
      navigate('/');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Ошибка при регистрации');
    } finally {
      setIsLoading(false);
    }
  };

  if (mode === 'choice') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <h1 className="text-3xl font-bold text-center mb-8">Авторизация</h1>
          <div className="space-y-4">
            <Button onClick={() => setMode('login')} fullWidth>
              Войти
            </Button>
            <Button variant="secondary" onClick={() => setMode('register')} fullWidth>
              Создать аккаунт
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'login') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <h1 className="text-3xl font-bold text-center mb-8">Авторизация</h1>
          <form onSubmit={loginForm.handleSubmit(handleLogin)} className="space-y-4">
            <Input
              label="Введите телефон"
              placeholder="+7 (999) 123-45-67"
              error={loginForm.formState.errors.phone?.message}
              {...loginForm.register('phone')}
            />
            <Input
              label="Введите пароль"
              type="password"
              placeholder="••••••"
              error={loginForm.formState.errors.password?.message}
              {...loginForm.register('password')}
            />
            <Button type="submit" loading={isLoading} fullWidth>
              Войти
            </Button>
            <Button variant="secondary" onClick={() => setMode('choice')} fullWidth>
              Назад
            </Button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <h1 className="text-3xl font-bold text-center mb-8">Авторизация</h1>
        <form onSubmit={registerForm.handleSubmit(handleRegister)} className="space-y-4">
          <Input
            label="Введите имя пользователя"
            placeholder="Иван Иванов"
            error={registerForm.formState.errors.name?.message}
            {...registerForm.register('name')}
          />
          <Input
            label="Введите номер телефона"
            placeholder="+7 (999) 123-45-67"
            error={registerForm.formState.errors.phone?.message}
            {...registerForm.register('phone')}
          />
          <Input
            label="Придумайте пароль"
            type="password"
            placeholder="••••••"
            error={registerForm.formState.errors.password?.message}
            {...registerForm.register('password')}
          />
          <Input
            label="Повторите пароль"
            type="password"
            placeholder="••••••"
            error={registerForm.formState.errors.confirmPassword?.message}
            {...registerForm.register('confirmPassword')}
          />
          <Button type="submit" loading={isLoading} fullWidth>
            Создать аккаунт
          </Button>
          <Button variant="secondary" onClick={() => setMode('choice')} fullWidth>
            Назад
          </Button>
        </form>
      </div>
    </div>
  );
}