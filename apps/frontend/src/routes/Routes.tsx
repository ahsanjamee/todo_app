import App from "@/App"
import ErrorBoundaryPage from "@/Error/ErrorBoundaryPage"
import { ErrorBoundary } from "react-error-boundary"
import { createBrowserRouter, RouterProvider } from "react-router-dom"

export const Routes = () => {
    const router = createBrowserRouter([
        {
            path: '/',
            element: (
                <ErrorBoundary FallbackComponent={ErrorBoundaryPage}>
                  <App />
                </ErrorBoundary>
              ),
        }
    ])

    return <RouterProvider router={router} />;
};