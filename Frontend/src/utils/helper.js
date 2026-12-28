import { redirect } from '@tanstack/react-router';
import { getCurrentUser } from '../api/user.api.js';
import { login, logout } from '../store/slice/authSlice.js';

export const checkAuth = async ({ context }) => {
    const { queryClient, store } = context;

    try {
        const data = await queryClient.ensureQueryData({
            queryKey: ['currentUser'],
            queryFn: getCurrentUser,
        });

        if (!data?.user) {
            store.dispatch(logout());
            return redirect({ to: '/auth' });
        }

        store.dispatch(login(data.user));
        return true;
    } catch {
        store.dispatch(logout());
        return redirect({ to: '/auth' });
    }
};
