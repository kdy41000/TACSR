import axios from "axios";

const $axios = axios.create({
  baseURL: "/api",
});

$axios.interceptors.request.use((config) => {
  config.withCredentials = true;
  return config;
});

$axios.interceptors.response.use(
  (res) => {
    return res;
  },
  async (err) => {
    if (err.response?.status === 401) {
      window.location.href = "/login";
    }

    return Promise.reject(err);
  }
);

export default $axios;
