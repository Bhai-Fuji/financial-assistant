import { body, validationResult } from 'express-validator';
import { Request, Response, NextFunction } from 'express';

export const validatePhone = (phone: string): boolean => {
  const phoneRegex = /^(\+7|8)?[\s\-]?\(?[489][0-9]{2}\)?[\s\-]?[0-9]{3}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}$/;
  return phoneRegex.test(phone);
};

export const formatPhone = (phone: string): string => {
  return phone.replace(/[\s\-\(\)]/g, '');
};

export const validateRequest = (req: Request, res: Response, next: NextFunction) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

export const registerValidation = [
  body('phone').custom((value) => {
    if (!validatePhone(value)) {
      throw new Error('Некорректный номер телефона');
    }
    return true;
  }),
  body('password').isLength({ min: 6 }).withMessage('Пароль должен быть минимум 6 символов'),
  body('name').notEmpty().withMessage('Имя обязательно'),
  validateRequest
];

export const loginValidation = [
  body('phone').notEmpty().withMessage('Введите телефон'),
  body('password').notEmpty().withMessage('Введите пароль'),
  validateRequest
];