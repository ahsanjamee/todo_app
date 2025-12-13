import { io, Socket } from 'socket.io-client';

export type NotificationEvent = 'NOTIFICATION' | 'UNSEEN_COUNT';

export type SocketClientType = {
    socket: Socket;
    on: (event: NotificationEvent, callback: (payload: any) => void) => void;
    off: (event: NotificationEvent, callback?: (payload: any) => void) => void;
    disconnect: () => void;
}

export const createSocketClient = (token: string): SocketClientType => {
    const baseUrl = import.meta.env.VITE_API_URL;

    const socket = io(baseUrl, {
        transports: ['websocket'],
        path: '/socket.io',
        auth: {
            token,
        },
        reconnection: true,
        reconnectionAttempts: Infinity,
        reconnectionDelay: 1000,
        withCredentials: true,
    })

    const on = (event: NotificationEvent, callback: (payload: any) => void) => socket.on(event, callback);
    const off = (event: NotificationEvent, callback?: (payload: any) => void) => socket.off(event, callback);
    const disconnect = () => socket.disconnect();

    return {
        socket,
        on,
        off,
        disconnect,
    }
}