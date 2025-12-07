import { FallbackProps } from 'react-error-boundary';

const ErrorBoundaryPage = ({ error}: FallbackProps) => {

    return (
        <div id="error-page" className="h-[100vh] w-full flex flex-col items-center bg-[#F2F4F5]">
           <div className="medium-2xl-700 text-center">Something went wrong</div>
           <div className="normal-xs-400 text-center">{error?.message}</div>
        </div>
    );
};
export default ErrorBoundaryPage;
