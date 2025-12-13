import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/authStore';
import { Notification, NotificationResponseDTO, notificationService } from './services/notification.service';
import { createSocketClient } from '@/socket/client';
import { BellIcon } from 'lucide-react';
import { NotificationList } from './NotificationList';
import { Menu } from '@mantine/core';

export const NotificationBell = () => {
    const accessToken = useAuthStore((s) => s.accessToken);
    const [count, setCount] = useState<number>(0);
    const [notificationsData, setNotificationsData] = useState<Notification[]>([]);

    const { data: notifications, isLoading } = notificationService.getNotifications();
    const { mutateAsync: markAsSeen } = notificationService.markAsSeen();

    useEffect(() => {
        if (notifications) {
            setCount(notifications.unSeenCount || 0);
            setNotificationsData(notifications.notifications || []);
        }
    }, [notifications]);

    useEffect(() => {
        if (!accessToken) return;
        const client = createSocketClient(accessToken);
        
        client.on('UNSEEN_COUNT', (newCount: number) => {
            setCount(newCount);
        });

        client.on('NOTIFICATION', (notification: NotificationResponseDTO) => {
            setNotificationsData((prev) => [...notification.notifications, ...prev]);
        });

        return () => {
            client.off('UNSEEN_COUNT');
            client.off('NOTIFICATION');
            client.disconnect();
        };
    }, [accessToken]);

    const handleMenuOpen = async () => {
        const unseenIds = notificationsData
            .filter((n) => !n.isSeen)
            .map((n) => n.id);
        
        if (unseenIds.length > 0) {
            await markAsSeen({ ids: unseenIds });
            setCount(0);
            setNotificationsData((prev) => prev.map((n) => ({ ...n, isSeen: true })));
        }
    };

    return (
        <Menu shadow="md" width={320} position="bottom-end" onOpen={handleMenuOpen}>
            <Menu.Target>
                <div className="relative inline-flex items-center cursor-pointer">
                    <BellIcon className="w-5 h-5 mt-2" />
                    {count > 0 && (
                        <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-[4px] rounded-full bg-red-600 text-white text-[10px] leading-[18px] text-center font-semibold">
                            {count > 9 ? '9+' : count}
                        </span>
                    )}
                </div>
            </Menu.Target>

            <Menu.Dropdown>
                <div className="p-4">
                    <NotificationList notifications={notificationsData} isLoading={isLoading} />
                </div>
            </Menu.Dropdown>
        </Menu>
    );
};
