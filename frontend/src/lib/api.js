import axios from 'axios';
const api=axios.create({baseURL:import.meta.env.VITE_API_URL||'http://localhost:8000/api',timeout:12000});
api.interceptors.request.use(config=>{const token=localStorage.getItem('cc_access');if(token)config.headers.Authorization=`Bearer ${token}`;return config;});
api.interceptors.response.use(r=>r,async error=>{const original=error.config;if(error.response?.status===401&&!original._retry&&localStorage.getItem('cc_refresh')){original._retry=true;try{const {data}=await axios.post(`${api.defaults.baseURL}/auth/refresh/`,{refresh:localStorage.getItem('cc_refresh')});localStorage.setItem('cc_access',data.access);if(data.refresh)localStorage.setItem('cc_refresh',data.refresh);original.headers.Authorization=`Bearer ${data.access}`;return api(original);}catch{localStorage.removeItem('cc_access');localStorage.removeItem('cc_refresh');window.location.assign('/login');}}return Promise.reject(error);});
export default api;
