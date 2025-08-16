import axios from 'axios';
import * as Keychain from 'react-native-keychain';

const YOUR_LOCAL_IP = '127.0.0.1';
const API_PORT = 3000;

const apiClient = axios.create({
    baseURL: `http://${YOUR_LOCAL_IP}:${API_PORT}/api`,
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 10000,
});

apiClient.interceptors.request.use(
    async (config) => {
        try {
            const credentials = await Keychain.getGenericPassword({ service: 'userToken' });
            if (credentials && config.url !== '/login' && config.url !== '/admin/register') {
                config.headers.Authorization = `Bearer ${credentials.password}`;
            }
        } catch (error) {
            console.error('Failed to retrieve token from Keychain:', error);
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            console.warn('Unauthorized access detected. Clearing token and redirecting to login.');
            Keychain.resetGenericPassword({ service: 'userToken' });
        }
        return Promise.reject(error);
    }
);

export default apiClient;
