import { Outlet } from "@tanstack/react-router";
import Navbar from "./components/Navbar.jsx";
import { useDispatch } from "react-redux";
import { useEffect } from "react";
import { getCurrentUser } from "./api/user.api.js";
import { login } from "./store/slice/authSlice.js";
import { useQuery } from "@tanstack/react-query";

const RootLayout = () => {
    const dispatch = useDispatch();
    const { data } = useQuery({
        queryKey: ['currentUser'],
        queryFn: getCurrentUser,
        retry: false,
    });

    useEffect(() => {
        if(data?.user) {
            dispatch(login(data.user));
        }
    }, [data, dispatch]);

    return (
        <div className="flex min-h-screen flex-col bg-slate-50">
            <Navbar />
            <main className="flex-1">
                <Outlet />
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
}

export default RootLayout;
