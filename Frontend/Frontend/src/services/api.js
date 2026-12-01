import axios from "axios";

const API = axios.create({
    baseURL: "https://bitmax-ticketing-system.onrender.com/api/v1",
    withCredentials: true,
    headers: {
        "Content-Type": "application/json",
    },
});

// Separate instance for refreshing tokens
const refreshAPI = axios.create({
    baseURL: "https://bitmax-ticketing-system.onrender.com/api/v1",
    withCredentials: true,
    headers: {
        "Content-Type": "application/json",
    },
});

// Attach access token to every request
API.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("accessToken");

        if (token) {
            config.headers = config.headers || {};
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

// Refresh token state
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
    failedQueue.forEach((request) => {
        if (error) {
            request.reject(error);
        } else {
            request.resolve(token);
        }
    });

    failedQueue = [];
};

// Handle expired access tokens
API.interceptors.response.use(
    (response) => response,

    async (error) => {
        const originalRequest = error.config;

        if (!error.response || !originalRequest) {
            return Promise.reject(error);
        }

        const status = error.response.status;
        const requestUrl = originalRequest.url || "";

        const excludedUrls = [
            "/auth/login",
            "/auth/register",
            "/auth/send-login-otp",
            "/auth/verify-login-otp",
            "/auth/verify-otp",
            "/auth/refresh-token",
            "/auth/logout",
        ];

        const isExcludedRequest = excludedUrls.some((url) =>
            requestUrl.includes(url)
        );

        if (
            status !== 401 ||
            originalRequest._retry ||
            isExcludedRequest
        ) {
            return Promise.reject(error);
        }

        originalRequest._retry = true;

        // If another request is already refreshing the token,
        // wait for that refresh to finish.
        if (isRefreshing) {
            return new Promise((resolve, reject) => {
                failedQueue.push({ resolve, reject });
            }).then((token) => {
                originalRequest.headers =
                    originalRequest.headers || {};

                originalRequest.headers.Authorization = `Bearer ${token}`;

                return API(originalRequest);
            });
        }

        isRefreshing = true;

        try {
            const response = await refreshAPI.post(
                "/auth/refresh-token"
            );

            const newAccessToken = response.data.accessToken;

            if (!newAccessToken) {
                throw new Error("New access token was not received");
            }

            localStorage.setItem("accessToken", newAccessToken);

            API.defaults.headers.common.Authorization =
                `Bearer ${newAccessToken}`;

            processQueue(null, newAccessToken);

            originalRequest.headers =
                originalRequest.headers || {};

            originalRequest.headers.Authorization =
                `Bearer ${newAccessToken}`;

            return API(originalRequest);

        } catch (refreshError) {
            processQueue(refreshError, null);

            localStorage.removeItem("accessToken");

            delete API.defaults.headers.common.Authorization;

            if (window.location.pathname !== "/login") {
                window.location.href = "/login";
            }

            return Promise.reject(refreshError);

        } finally {
            isRefreshing = false;
        }
    }
);

export default API;