import { Notification } from './services/notification.service';
import { Loader } from '@mantine/core';

type NotificationListProps = {
    notifications: Notification[];
    isLoading: boolean;
};

export const NotificationList = ({ notifications, isLoading }: NotificationListProps) => {
    if (isLoading) return <Loader />;

    if (!notifications || notifications.length === 0) {
        return <div className='w-full h-full flex items-center justify-center'>No notifications</div>;
    }

    return (
        <div className="flex flex-col gap-2 overflow-y-auto max-h-[300px]">
            <h1 className="font-semibold text-lg mb-2">Notifications</h1>
            {notifications.map((notification) => (
                <div
                    key={notification.id}
                    className={`p-3 rounded-lg cursor-pointer border bg-gray-50 border-gray-200`}
                >
                    <h2 className={`font-medium text-gray-900`}>
                        {notification.title}
                    </h2>
                    <p className={`text-sm mt-1 text-gray-700`}>
                        {notification.message}
                    </p>
                </div>
            ))}
        </div>
    );
};