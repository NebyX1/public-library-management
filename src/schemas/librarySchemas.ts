import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Ingresá un email válido'),
  password: z.string().min(1, 'Ingresá tu contraseña'),
});

export const bookSchema = z.object({
  title: z.string().min(1, 'El título es obligatorio').max(240),
  subtitle: z.string().max(240).optional().or(z.literal('')),
  author_names: z.string().min(1, 'Ingresá al menos un autor').max(320),
  isbn: z.string().max(24).optional().or(z.literal('')),
  category_name: z.string().max(120).optional().or(z.literal('')),
  publisher_name: z.string().max(160).optional().or(z.literal('')),
  publication_year: z.number().int().min(0).max(new Date().getFullYear() + 2).optional().nullable(),
  language: z.string().max(80).optional().or(z.literal('')),
  description: z.string().max(4000).optional().or(z.literal('')),
  cover_url: z.string().max(500).optional().or(z.literal('')),
  keywords: z.string().max(500).optional().or(z.literal('')),
  is_public: z.boolean().optional(),
});

export const readerSchema = z.object({
  first_name: z.string().min(1, 'El nombre es obligatorio').max(100),
  last_name: z.string().min(1, 'El apellido es obligatorio').max(100),
  document: z.string().min(1, 'El documento es obligatorio').max(40),
  email: z.string().email('Ingresá un email válido'),
  phone: z.string().max(80).optional().or(z.literal('')),
  address: z.string().max(240).optional().or(z.literal('')),
  locality: z.string().max(120).optional().or(z.literal('')),
  notes: z.string().max(1000).optional().or(z.literal('')),
});

export const requestSchema = z.object({
  first_name: z.string().min(1, 'Ingresá tu nombre'),
  last_name: z.string().min(1, 'Ingresá tu apellido'),
  document: z.string().min(1, 'Ingresá tu documento'),
  email: z.string().email('Ingresá un email válido'),
  phone: z.string().optional(),
  notes: z.string().optional(),
});