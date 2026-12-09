import axios from 'axios';
import { getApiBaseUrl } from './api';

/**
 * Shared Axios instance for all API requests from the frontend.
 *
 * @remarks
 * - Server-side requests use `API_URL`; browser requests use
 *   `NEXT_PUBLIC_API_PREFIX` (both must point at the backend directly).
 * - No Next.js reverse proxy is used: the backend must allow this origin via CORS.
 * - Cookies are sent cross-origin via `withCredentials`, so the API must allow
 *   credentials from the frontend origin.
 * - Requests time out after 5 seconds.
 */
export const axiosInstance = axios.create({
  baseURL: getApiBaseUrl(),
  headers: {
    Accept: 'application/json',
  },
  withCredentials: true,
  timeout: 5000,
});
