import { FC, PropsWithChildren } from "react";

export const AuthLayout: FC<PropsWithChildren<{ title: string }>> = ({ children, title }) => {
  return (
    <div className="h-screen w-screen overflow-auto flex justify-center items-center bg-[#F2F4F5] relative">
      <div className="sm:w-[460px] h-max rounded-md p-10 mb-5 shadow-[0_4px_24px_0px_rgba(0,0,0,0.04)] bg-white">
        <h1 className="text-2xl font-bold text-center text-gray-800 mb-2">
          {title}
        </h1>
        {children}
      </div>
    </div>
  );
};
