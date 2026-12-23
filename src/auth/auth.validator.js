import { z } from 'zod';

export const registerSchema = z.object({
  name: z
    .string({ error: 'Name is required' })
    .trim()
    .min(1, 'Name cannot be empty'),

  email: z.string({ error: 'Email is required' }).trim().toLowerCase(),

  password: z
    .string({ error: 'Password is required' })
    .min(8, 'Password must be at least 8 characters '),
});
export const loginSchema = z.object({
  password: z
    .string({ error: 'Password is required' })
    .min(8, 'Password  must be atleast 8 characters '),
  email: z.string({ error: 'Email is required ' }).trim(),
});
