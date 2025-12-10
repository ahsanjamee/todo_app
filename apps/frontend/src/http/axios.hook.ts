import { useAuthStore } from '../store/authStore';
import axios from 'axios';
import { useMemo } from 'react';
import { LoginResponse } from '../types/authTypes';

const isJWTExpired = (token: string) => {
	try {
		// eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
		const jwt = JSON.parse(atob(token.split('.')[1]!));

		return Date.now() + 10_000 >= jwt.exp * 1000;
	} catch (error) {
		return true;
	}
};

export const createAuthAxios = ({
	getAccessToken,
	getRefreshToken,
	setAccessToken,
	onLogout,
}: {
	getAccessToken: () => string;
	getRefreshToken: () => string;
	setAccessToken: (token: string) => void;
	onLogout: () => void;
}) => {
	const instance = axios.create({
		baseURL: import.meta.env.VITE_API_URL,
		validateStatus: () => true,
	});

	instance.interceptors.request.use(async (config) => {
		const accessToken = getAccessToken();

		if (!accessToken) {
			throw new Error('Not_authenticated');
		}

		const isAccessTokenExpired = isJWTExpired(accessToken);

		if (!isAccessTokenExpired) {
			config.headers.Authorization = `Bearer ${accessToken}`;

			return config;
		}

		const refreshToken = getRefreshToken();

		if (!refreshToken) {
			onLogout();
			return config;
		}

		const isRefreshTokenExpired = isJWTExpired(refreshToken);

		if (isRefreshTokenExpired) {
			onLogout();
			return config;
		}

		try {
			const { data } = await axios.post<LoginResponse>(`${instance.defaults.baseURL}/auth/refresh/jwt-token`, {
				refreshToken: refreshToken,
			});

			config.headers.Authorization = `Bearer ${data.accessToken}`;

			setAccessToken(data.accessToken);
		} catch (error) {
			console.error(error);

			onLogout();
			return config;
		}

		return config;
	});

	instance.interceptors.response.use((response) => {
		if (response.status === 401) {
			onLogout();
		}

		return response;
	});

	return instance;
};

export const useAuthAxios = () => {
	const authStore = useAuthStore;

	const axiosInstance = useMemo(() => {
		const instance = createAuthAxios({
			getAccessToken: () => authStore.getState().accessToken,
			getRefreshToken: () => authStore.getState().refreshToken,
			onLogout: () => authStore.getState().clearAuth(),
			setAccessToken: (token) => authStore.getState().setAccessToken(token),
		});

		return instance;
	}, [authStore]);

	return axiosInstance;
};

export const usePublicAxios = () => {
	const instance = axios.create({
		baseURL: import.meta.env.VITE_API_URL,
		validateStatus: () => true,
	});

	return instance;
};
