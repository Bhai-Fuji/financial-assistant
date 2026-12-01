import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { UserModel } from '../models/User';
import { formatPhone, validatePhone } from '../middleware/validation';

export class AuthController {
  static async register(req: Request, res: Response) {
    try {
      const { phone, password, name, surname, birth_date } = req.body;
      
      const formattedPhone = formatPhone(phone);
      if (!validatePhone(phone)) {
        return res.status(400).json({ error: 'Некорректный номер телефона' });
      }
      
      const existingUser = await UserModel.findByPhone(formattedPhone);
      if (existingUser) {
        return res.status(400).json({ error: 'Аккаунт с таким номером уже существует' });
      }
      
      const userId = await UserModel.create(
        { phone: formattedPhone, name, surname, birth_date },
        password
      );
      
      const token = jwt.sign({ userId }, process.env.JWT_SECRET!, { expiresIn: '30d' });
      
      res.json({ token, userId });
    } catch (error) {
      console.error('Registration error:', error);
      res.status(500).json({ error: 'Ошибка при регистрации' });
    }
  }

  static async login(req: Request, res: Response) {
    try {
      const { phone, password } = req.body;
      
      if (!phone || !password) {
        return res.status(400).json({ error: 'Заполните все поля' });
      }
      
      const formattedPhone = formatPhone(phone);
      const user = await UserModel.findByPhone(formattedPhone);
      
      if (!user) {
        return res.status(400).json({ 
          error: 'Нет аккаунта с таким номером',
          supportPhone: '+79168008800'
        });
      }
      
      const isValidPassword = await UserModel.verifyPassword(formattedPhone, password);
      
      if (!isValidPassword) {
        return res.status(400).json({ 
          error: 'Неверный пароль',
          supportPhone: '+79168008800'
        });
      }
      
      const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET!, { expiresIn: '30d' });
      
      res.json({ token, userId: user.id, name: user.name });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ error: 'Ошибка при входе' });
    }
  }

  static async getProfile(req: Request & { userId?: number }, res: Response) {
    try {
      const user = await UserModel.findById(req.userId!);
      
      if (!user) {
        return res.status(404).json({ error: 'Пользователь не найден' });
      }
      
      res.json(user);
    } catch (error) {
      res.status(500).json({ error: 'Ошибка при получении профиля' });
    }
  }

  static async updateProfile(req: Request & { userId?: number }, res: Response) {
    try {
      const { name, surname, birth_date } = req.body;
      
      if (!name) {
        return res.status(400).json({ error: 'Имя не может быть пустым' });
      }
      
      await UserModel.update(req.userId!, { name, surname, birth_date });
      
      res.json({ message: 'Профиль обновлен' });
    } catch (error) {
      res.status(500).json({ error: 'Ошибка при обновлении профиля' });
    }
  }

  static async deleteProfile(req: Request & { userId?: number }, res: Response) {
    try {
      const { password } = req.body;
      
      const success = await UserModel.delete(req.userId!, password);
      
      if (!success) {
        return res.status(400).json({ error: 'Неверный пароль' });
      }
      
      res.json({ message: 'Профиль удален' });
    } catch (error) {
      res.status(500).json({ error: 'Ошибка при удалении профиля' });
    }
  }
}