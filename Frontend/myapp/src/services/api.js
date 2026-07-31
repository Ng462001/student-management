import axios from 'axios';

const getHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
  };
};

const handleUnauthorized = (error) => {
  if (error.response && error.response.status === 401) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    if (!window.location.pathname.includes('/login')) {
      window.location.href = '/login';
    }
  }
  return Promise.reject(error);
};

const api = {
  get: (url, config = {}) =>
    axios.get(url, { ...config, headers: { ...getHeaders(), ...config.headers } })
      .catch(handleUnauthorized),

  post: (url, data, config = {}) =>
    axios.post(url, data, { ...config, headers: { ...getHeaders(), ...config.headers } })
      .catch(handleUnauthorized),

  put: (url, data, config = {}) =>
    axios.put(url, data, { ...config, headers: { ...getHeaders(), ...config.headers } })
      .catch(handleUnauthorized),

  delete: (url, config = {}) =>
    axios.delete(url, { ...config, headers: { ...getHeaders(), ...config.headers } })
      .catch(handleUnauthorized)
};

export default api;
