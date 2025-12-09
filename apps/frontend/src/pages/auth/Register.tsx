import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { TextInput, PasswordInput, Button } from '@mantine/core';
import { registerValidationSchema, RegisterValidationType } from './types';
import { authService } from './service/auth.service';
import { useAuthStore } from '@/store/authStore';
import { useNavigate } from 'react-router-dom';
import { AuthLayout } from '../layouts/AuthLayout';

export const Register = () => {
	const navigate = useNavigate();
	const { setAccessToken, setRefreshToken, setUser, setIsAuthenticated } = useAuthStore();

	const {
		register,
		handleSubmit,
		formState: { errors },
	} = useForm<RegisterValidationType>({
		resolver: zodResolver(registerValidationSchema()),
		defaultValues: {
			name: '',
			email: '',
			password: '',
		},
	});

	const { mutateAsync, isPending } = authService.register();

	const onSubmit = async (data: RegisterValidationType) => {
		const result = await mutateAsync(data);
		if (result) {
			setAccessToken(result.accessToken);
			setRefreshToken(result.refreshToken);
			setUser(result.user);
			setIsAuthenticated(true);
			navigate('/');
		}
	};

	return (
		<AuthLayout title='Sign Up'>
			
			<form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
				<TextInput
					label="Name"
					placeholder="Your name"
					{...register('name')}
					error={errors.name?.message}
				/>

				<TextInput
					label="Email"
					placeholder="you@example.com"
					{...register('email')}
					error={errors.email?.message}
				/>

				<PasswordInput
					label="Password"
					placeholder="Enter your password"
					{...register('password')}
					error={errors.password?.message}
				/>

				<Button
					type="submit"
					fullWidth
					bg={'#077A64'}
					color={'white'}
					loading={isPending}
					className="mt-6"
				>
					Sign Up
				</Button>
			</form>

			<p className="text-center text-gray-500 mt-6">
				Already have an account?{' '}
				<span className='text-blue-600 hover:text-blue-500 cursor-pointer' onClick={() => navigate('/login')}>
					Sign in
				</span>
			</p>
		</AuthLayout>
	);
};

export default Register;
