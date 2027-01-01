import { z } from 'zod';
export const ReviewSchema = z.object({
  name: z
    .string({ error: 'Name is required' })
    .trim()
    .min(1, 'Name cannot be empty'),
  comment: z.trim().max(1000, 'comments maximum character will be 1000'),

});
