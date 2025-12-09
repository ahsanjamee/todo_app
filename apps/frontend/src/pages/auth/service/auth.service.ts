import { usePublicAxios } from "@/http/axios.hook";
import { LoginResponse } from "@/types/authTypes";
import { processResponse } from "@/utils/api";
import { useMutation } from "@tanstack/react-query";
import { notifications } from '@mantine/notifications';


type LoginDTO = {
    email: string;
    password: string;
}

type RegisterDTO = {
    email: string;
    password: string;
    name: string;
}

export const authService = {
    login : () => {
        const axios = usePublicAxios();

        return useMutation({
            mutationFn: async (data: LoginDTO) => {
                return processResponse(() => axios.post<LoginResponse>('/auth/login', data));
            },
            onSuccess: () => {
                notifications.show({ message: 'Login successful', color: 'green' });
            },
            onError: (error) => {
                notifications.show({ message: error.message, color: 'red' });
            },
        });
    },

    register : () => {
        const axios = usePublicAxios();

        return useMutation({
            mutationFn: async (data: RegisterDTO) => {
                return processResponse(() => axios.post<LoginResponse>('/auth/register', data));
            },
            onSuccess: () => {
                notifications.show({ message: 'Register successful', color: 'green' });
            },
            onError: (error) => {
                notifications.show({ message: error.message, color: 'red' });
            },
        });
    },
};