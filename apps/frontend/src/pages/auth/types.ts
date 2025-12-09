import { z } from 'zod';

export const loginValidationSchema = () =>
	z.object({
		email: z
			.email({ message: 'Must be a valid email' }),
		password: z
			.string()
			.trim()
			.min(1, { message: 'Password is required' }),
	});

export type LoginValidationType = z.infer<ReturnType<typeof loginValidationSchema>>;

export const registerValidationSchema = () =>
	z.object({
		email: z
			.email({ message: 'Must be a valid email' }),
		password: z
			.string()
			.trim()
			.min(8, { message: 'Password must be min 8 characters' }),
		name: z.string().trim().min(1, { message: 'Name is required' }),
	});

export type RegisterValidationType = z.infer<ReturnType<typeof registerValidationSchema>>;