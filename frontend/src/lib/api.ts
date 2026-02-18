import axios from "axios";

// Create Axios instance
export const api = axios.create({
  baseURL: "/api",
  withCredentials: true, // Necessary if we use cookies for auth
  headers: {
    "Content-Type": "application/json",
  },
});

// Response interceptor for error handling
api.interceptors.response.use(
  response => response,
  error => {
    // Standardize error handling or logging here
    const message =
      error.response?.data?.error ||
      error.message ||
      "An unexpected error occurred";

    // Optional: Redirect to login on 401, etc.
    if (error.response?.status === 401) {
      // Handle unauthorized
      console.warn("Unauthorized access");
    }

    return Promise.reject(new Error(message));
  }
);
