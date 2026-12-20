import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(80),
  email: z.string().trim().email('Please provide a valid email address.').toLowerCase(),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters.')
    .max(72, 'Password is too long.'),
  city: z.string().trim().min(2).max(60).optional().default('Pune'),
  experienceLevel: z.enum(['beginner', 'intermediate', 'advanced']).optional().default('beginner'),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Please provide a valid email address.').toLowerCase(),
  password: z.string().min(1, 'Password is required.'),
});

export const createBookingSchema = z.object({
  trailId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid trail ID.'),
  trekDate: z.string().trim().min(4, 'Please select a trek date.'),
  seats: z.coerce.number().int().min(1, 'Book at least 1 seat.').max(8, 'Maximum 8 seats per booking.'),
  pickupPoint: z.string().trim().min(2, 'Please select a Pune pickup point.').max(120),
  emergencyContact: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s]{8,16}$/, 'Enter a valid emergency phone number.'),
  notes: z.string().trim().max(300).optional().default(''),
});

export const createFeedPostSchema = z.object({
  trailId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Please choose a valid trail.'),
  condition: z.enum(['clear', 'foggy', 'crowded', 'slippery', 'rain', 'parking', 'closed']),
  crowdLevel: z.enum(['low', 'moderate', 'high']).optional().default('moderate'),
  message: z
    .string()
    .trim()
    .min(6, 'Update must be at least 6 characters.')
    .max(280, 'Keep live updates within 280 characters.'),
});

export const nearbyQuerySchema = z.object({
  lat: z.coerce.number().min(-90, 'Latitude out of range.').max(90, 'Latitude out of range.'),
  lng: z.coerce.number().min(-180, 'Longitude out of range.').max(180, 'Longitude out of range.'),
  maxKm: z.coerce.number().min(5).max(500).optional().default(180),
});
