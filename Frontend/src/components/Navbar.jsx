import { Link, useNavigate } from '@tanstack/react-router';
import { useQueryClient } from '@tanstack/react-query';
import { useDispatch, useSelector } from 'react-redux';
import { logoutUser } from '../api/user.api.js';
import { logout } from '../store/slice/authSlice.js';

const Navbar = () => {
    const { isAuthenticated, user } = useSelector((state) => state.auth);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const handleLogout = async () => {
        try {
            await logoutUser();
        } catch (error) {
            console.error('Logout failed:', error);
        } finally {
            dispatch(logout());
            queryClient.removeQueries({ queryKey: ['currentUser'] });
            queryClient.removeQueries({ queryKey: ['userUrls'] });
            navigate({ to: '/' });
        }
    };

    return (
        <nav className="border-b border-slate-200 bg-white">
            <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6 lg:px-8">
                <Link to="/" className="text-xl font-bold text-slate-900">
                    URL Shortener
                </Link>

                <div className="flex items-center gap-4">
                    {isAuthenticated ? (
                        <>
                            <Link
                                to="/dashboard"
                                className="text-sm font-medium text-slate-700 hover:text-indigo-600"
                            >
                                Dashboard
                            </Link>
                            <span className="hidden text-sm text-slate-600 sm:inline">
                                Welcome, {user?.name || user?.email || 'User'}
                            </span>
                            <button
                                type="button"
                                onClick={handleLogout}
                                className="cursor-pointer rounded-md bg-red-500 px-4 py-2 text-sm font-medium text-white hover:bg-red-600"
                            >
                                Logout
                            </button>
                        </>
                    ) : (
                        <Link
                            to="/auth"
                            className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                        >
                            Login
                        </Link>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;