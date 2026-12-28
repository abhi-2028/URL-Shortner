import { Outlet, useNavigate } from "@tanstack/react-router";
import Navbar from "./components/Navbar.jsx";
import { useDispatch, useSelector } from "react-redux";
import { Suspense, useEffect, useRef } from "react";
import { getCurrentUser } from "./api/user.api.js";
import { login, logout } from "./store/slice/authSlice.js";
import { useQuery, useQueryClient } from "@tanstack/react-query";

const RootLayout = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
    const isAuthenticatedRef = useRef(isAuthenticated);

    useEffect(() => {
        isAuthenticatedRef.current = isAuthenticated;
    }, [isAuthenticated]);

    const { data } = useQuery({
        queryKey: ['currentUser'],
        queryFn: getCurrentUser,
        retry: false,
    });

    useEffect(() => {
        if (data?.user) {
            dispatch(login(data.user));
        }
    }, [data, dispatch]);

    useEffect(() => {
        const handleSessionExpired = () => {
            const wasAuthenticated = isAuthenticatedRef.current;
            dispatch(logout());
            queryClient.removeQueries({ queryKey: ['currentUser'] });
            queryClient.removeQueries({ queryKey: ['userUrls'] });
            if (wasAuthenticated && window.location.pathname.startsWith('/dashboard')) {
                navigate({ to: '/auth' });
            }
        };

        window.addEventListener('auth:session-expired', handleSessionExpired);
        return () => window.removeEventListener('auth:session-expired', handleSessionExpired);
    }, [dispatch, navigate, queryClient]);

    return (
        <div className="flex min-h-screen flex-col bg-slate-50">
            <Navbar />
            <main className="flex-1">
                <Suspense
                    fallback={
                        <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center text-sm text-slate-500">
                            Loading...
                        </div>
                    }
                >
                    <Outlet />
                </Suspense>
            </main>
            <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500">
                <p>
                    URL Shortener &middot; Portfolio project by Abhirup Biswas &middot;{' '}
                    <a
                        href="https://github.com/abhi-2028/URL-Shortner"
                        target="_blank"
                        rel="noreferrer"
                        className="font-medium text-indigo-600 hover:underline"
                    >
                        Source on GitHub
                    </a>
                </p>
            </footer>
        </div>
    );
};

export default RootLayout;
