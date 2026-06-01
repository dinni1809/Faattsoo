import mongoose from 'mongoose';
import { z } from 'zod';

export const objectIdSchema = z.string().refine((value) => mongoose.Types.ObjectId.isValid(value), {
  message: 'Invalid id',
});

export const restaurantCreateSchema = z.object({
  name: z.string().trim().min(1),
  area: z.string().trim().min(1),
  cuisine: z.string().trim().min(1),
  price_range: z.enum(['budget', 'mid', 'premium']),
  faattsoo_rating: z.number().min(1).max(10),
  banner_image_url: z.string().trim().optional(),
  description: z.string().trim().optional(),
});

export const restaurantUpdateSchema = restaurantCreateSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0, { message: 'At least one field is required' });

export const menuItemSchema = z.object({
  restaurant_id: objectIdSchema,
  name: z.string().trim().min(1),
  description: z.string().trim().optional(),
  price: z.number().min(0),
  category: z.string().trim().min(1),
  spice_level: z.enum(['none', 'mild', 'medium', 'hot', 'very_hot']),
});

export const menuUpdateSchema = menuItemSchema
  .omit({ restaurant_id: true })
  .partial()
  .refine((value) => Object.keys(value).length > 0, {
    message: 'At least one field is required',
  });

export const reviewUpsertSchema = z.object({
  restaurant_id: objectIdSchema,
  body: z.string().trim().min(100),
});

export async function parseJson(request: Request): Promise<unknown> {
  return request.json().catch(() => null);
}

export function validationError(error: unknown) {
  if (error instanceof z.ZodError) {
    return {
      error: 'Validation failed',
      issues: error.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      })),
    };
  }

  return { error: 'Validation failed' };
}
