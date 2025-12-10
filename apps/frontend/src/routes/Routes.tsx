import App from "@/App";
import ErrorBoundaryPage from "@/Error/ErrorBoundaryPage";
import { useAuthStore } from "@/store/authStore";
import { Loader } from "@mantine/core";
import { FC, lazy, PropsWithChildren, Suspense, useEffect } from "react";
import { ErrorBoundary } from "react-error-boundary";
import {
  createBrowserRouter,
  RouterProvider,
  useNavigate,
} from "react-router-dom";

type DefaultComponent = {
  default: FC;
};

type LazyFactoryProps = {
  factory: () => Promise<DefaultComponent>;
  dontAllowWhileloggedIn?: boolean;
};

const DontAllowWhileLoggedIn: FC<PropsWithChildren> = ({ children }) => {
  const navigate = useNavigate();

  const isLoggedIn = useAuthStore((s) => s.isAuthenticated);

  useEffect(() => {
    if (isLoggedIn) {
      navigate("/board");
    }
  }, [isLoggedIn, navigate]);

  return <>{children}</>;
};

const LazyFactory = ({ factory, dontAllowWhileloggedIn }: LazyFactoryProps) => {
  const Component = lazy(factory);

  const Wrapped = () => (
    <ErrorBoundary FallbackComponent={ErrorBoundaryPage}>
      {dontAllowWhileloggedIn ? (
        <DontAllowWhileLoggedIn>
          <Suspense fallback={<Loader />}>
            <Component />
          </Suspense>
        </DontAllowWhileLoggedIn>
      ) : (
        <Suspense fallback={<Loader />}>
          <Component />
        </Suspense>
      )}
    </ErrorBoundary>
  );

  return Wrapped;
};

const Components = {
  Login: LazyFactory({
    factory: () =>
      import("@/pages/auth/Login").then((m) => ({
        default: m.Login,
      })),
    dontAllowWhileloggedIn: true,
  }),

  Register: LazyFactory({
    factory: () =>
      import("@/pages/auth/Register").then((m) => ({
        default: m.Register,
      })),
    dontAllowWhileloggedIn: true,
  }),

  AppLayoutlazy: LazyFactory({
    factory: () => 
        import("@/pages/layouts/AppLayout").then((m) => ({
            default: m.AppLayout
        }))
  }),

  BoardLazy: LazyFactory({
    factory: () => 
        import("@/pages/board/BoardIndex").then((m) => ({
            default: m.BoardIndex
        }))
  })

};

export const Routes = () => {
  const router = createBrowserRouter([
    {
      path: "/",
      element: (
        <ErrorBoundary FallbackComponent={ErrorBoundaryPage}>
          <App />
        </ErrorBoundary>
      ),
      children: [
        {
            element: <Components.AppLayoutlazy/>,
            children: [
                {
                    path: '/board',
                    Component: Components.BoardLazy
                }
            ]
        }
      ]
    },
    {
      path: "/login",
      Component: Components.Login,
    },
    {
      path: "/register",
      Component: Components.Register,
    },
    {
        path: '*',
        element: <ErrorBoundaryPage error={new Error('Page Not Found')} resetErrorBoundary={() => {}} />,
      },
  ]);

  return <RouterProvider router={router} />;
};
