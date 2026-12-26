// طبقة الربط مع الباك إند.
// دلوقتي السيستم شغال ببيانات محلية (LocalStorage).
// لما الباك إند يجهز: حط لينك الـ API في ملف .env باسم VITE_API_URL
// وكل الشاشات هتشتغل عليه من غير ما تتغير.

export const API_URL = import.meta.env.VITE_API_URL || '';

export const isApiConnected = () => Boolean(API_URL);

export async function apiRequest(path, options = {}) {
  if (!API_URL) {
    throw new Error('API_NOT_CONNECTED');
  }

  const token = localStorage.getItem('rest_token');

  const response = await fetch(`${API_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    throw new Error(`API_ERROR_${response.status}`);
  }

  return response.json();
}

export async function testApiConnection() {
  if (!API_URL) return false;
  try {
    await apiRequest('/health');
    return true;
  } catch {
    return false;
  }
}