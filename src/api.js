export const API_URL = process.env.VUE_APP_API_URL?.replace(/\/+$/, '') ||
    (process.env.NODE_ENV === 'development' ? 'http://localhost:3001' : '');
