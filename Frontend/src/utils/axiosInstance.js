import axios from 'axios';

const configuredBaseUrl = import.meta.env.DEV
    ? (import.meta.env.VITE_API_URL?.trim() || 'http://localhost:3000')
    : (import.meta.env.VITE_API_URL?.trim() || '');

const BASE_URL = configuredBaseUrl.replace(/\/+$/, '');

const AUTH_NO_REFRESH_PATHS = [
    '/api/auth/login',
    '/api/auth/register',
    '/api/auth/refresh',
    '/api/auth/logout',
];

const shouldAttemptRefresh = (config) => {
    if (!config || config._retry || config._skipAuthRefresh) {
        return false;
    }
    const url = config.url || '';
    return !AUTH_NO_REFRESH_PATHS.some((path) => url.includes(path));
};

const formatAxiosError = (error) => {
    if (!error?.response && error && 'status' in error && 'message' in error) {
        return error;
    }
    return {
        message: error?.response?.data?.message || error?.message || 'Unknown error occurred',
        status: error?.response?.status,
        data: error?.response?.data,
    };
};

const axiosInstance = axios.create({
    baseURL: BASE_URL,
    timeout: 10000,
    withCredentials: true,
});

let refreshPromise = null;

// Response interceptor
axiosInstance.interceptors.response.use(
    (response) => response,
    async (error) => {
        if (error.response) {
            const { status, data } = error.response;

            if (status === 401 && shouldAttemptRefresh(error.config)) {
                const originalRequest = error.config;
                originalRequest._retry = true;

                try {
                    if (!refreshPromise) {
                        refreshPromise = axiosInstance
                            .post('/api/auth/refresh', undefined, { _skipAuthRefresh: true })
                            .finally(() => {
                                refreshPromise = null;
                            });
                    }
                    await refreshPromise;
                    return axiosInstance(originalRequest);
                } catch (refreshError) {
                    if (typeof window !== 'undefined') {
                        window.dispatchEvent(new CustomEvent('auth:session-expired'));
                    }
                    return Promise.reject(formatAxiosError(refreshError));
                }
            }

            if (status >= 500) {
                console.error(`Error (${status}):`, data);
            }
        } else if (error.request) {
            console.error('Network Error: No response received', error.request);
        } else {
            console.error('Error:', error.message);
        }

        return Promise.reject(formatAxiosError(error));
    }
);

export default axiosInstance;
