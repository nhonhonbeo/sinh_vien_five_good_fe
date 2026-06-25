import axios from 'axios';

// Định nghĩa URL gốc của Backend (Dễ dàng thay bằng link ngrok khi demo)
const API_BASE_URL = 'http://localhost:5000/api'; 

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Xử lý lỗi tập trung nếu cần
apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data?.message || 'Đã có lỗi xảy ra, vui lòng thử lại!';
    return Promise.reject(new Error(message));
  }
);

export default apiClient;