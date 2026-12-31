import { Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import { useDispatch, useSelector } from "react-redux";
import { Suspense, useEffect, useRef } from "react";
import { getCurrentUser } from "./api/user.api.js";
import { login, logout } from "./store/slice/authSlice.js";
import { useQuery, useQueryClient } from "@tanstack/react-query";

const RootLayout = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const pathname = useRouterState({ select: (state) => state.location.pathname });
    const isDashboard = pathname.startsWith('/dashboard');
    const isAuth = pathname.startsWith('/auth');
    const isPublicShell = !isDashboard && !isAuth;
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
        <div className="flex min-h-screen flex-col bg-canvas text-ink">
            {isPublicShell && <Navbar />}
            <main className="flex-1">
                <Suspense
                    fallback={
                        <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center text-sm text-[#6B6B65]">
                            Loading...
                        </div>
                    }
                >
                    <Outlet />
                </Suspense>
            </main>
            {isPublicShell && <Footer />}
        </div>
    );
};

export default RootLayout;
