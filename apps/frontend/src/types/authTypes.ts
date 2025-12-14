export interface Category {
    id: string;
    name: string;
    tickets: Ticket[];
}

export interface Ticket {
    id: string;
    title: string;
    description: string;
    categoryId: string;
}

export interface User {
    id: string;
    email: string;
    name: string;
    categories: Category[];
    tickets: Ticket[];
}


export type LoginResponse = {
    user: User;
    accessToken: string;
    refreshToken: string;
}
export interface AuthStore {
    isAuthenticated: boolean;
    accessToken: string;
    refreshToken: string;
    user: User | null;
    setIsAuthenticated: (isAuthenticated: boolean) => void;
    setAccessToken: (accessToken: string) => void;
    setRefreshToken: (refreshToken: string) => void;
    setUser: (user: User | null) => void;
    clearAuth: () => void;
}
