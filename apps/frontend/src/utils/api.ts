import { AxiosError, AxiosResponse } from 'axios';

type FailedResponse = {
	message: string;
};

class ApiError extends Error {
	constructor(message: string) {
		super(message);
		this.name = 'ApiError';
	}
}

export const processResponse = async <T>(fn: () => Promise<AxiosResponse<T>>): Promise<T> => {
	try {
		const res = await fn();

		if (res.status >= 200 && res.status < 300) {
			return res.data;
		}

		throw new ApiError((res.data as FailedResponse)?.message || 'Request failed');
	} catch (error) {

		if (error instanceof AxiosError) {
			const message = error.response?.data?.message || error.message;
			throw new ApiError(message);
		}

		if (error instanceof ApiError) {
			throw error;
		}

		throw new ApiError('Network_error');
	}
};
