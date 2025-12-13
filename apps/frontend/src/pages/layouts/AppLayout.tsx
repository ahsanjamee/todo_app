import { NotificationBell } from "@/features/notifications/NotificationBell";
import { useAuthStore } from "@/store/authStore";
import { AppShell } from "@mantine/core";
import { LogOutIcon } from "lucide-react";
import { Outlet } from "react-router-dom";

export const AppLayout = () => {
  const user = useAuthStore((state) => state.user);
  const onLogout = useAuthStore((state) => state.clearAuth);

  const getUserDisplayName = () => {
    if (user?.name) return user.name;
  };

  const getUserInitials = () => {
    if (user?.name) return user.name.charAt(0).toUpperCase();
  };

  return (
    <AppShell header={{ height: 64 }} padding="20px">
      <AppShell.Header className="p-4 bg-white shadow flex items-center justify-end">
        <div className="bg-gray-200 mr-4 flex font-bold text-lg justify-center items-center w-10 h-10 rounded-full">
          {getUserInitials()}
        </div>
        {getUserDisplayName()}
        <div className="ml-4">
          <NotificationBell />
        </div>
        <div
          className="ml-4 cursor-pointer  hover:text-blue-500"
          onClick={() => onLogout()}
        >
          <LogOutIcon className="w-4 h-4" />
        </div>
      </AppShell.Header>

      <AppShell.Main className="bg-[#F1F1F5] overflow-auto pt-6 px-6 lg:px-10">
        <Outlet />
      </AppShell.Main>
    </AppShell>
  );
};
