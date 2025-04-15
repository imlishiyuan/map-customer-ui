import './assets/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'

import axios from 'axios'
import VueAxios from 'vue-axios'

import App from './App.vue'
import router from './router'


const pinia = createPinia()


pinia.use(piniaPluginPersistedstate)



const app = createApp(App)

app.use(VueAxios, axios)
app.use(pinia)
app.use(router)

app.provide('axios', app.config.globalProperties.axios)

import userUser from './stores/user'
const user = userUser()

app.axios.interceptors.request.use((config)=>{
    config.baseURL = import.meta.env.VITE_BASE_URL
    
    config.withCredentials = true

    config.headers.set("TRACE-ID",crypto.randomUUID())
    
    if(!config.headers.has('token')){
        config.headers.set('token',user.user.token,true) 
    }
    return config;
},(error)=>{
    return Promise.reject(error);
});

app.axios.interceptors.response.use((response)=>{    
    return response;
},(error)=>{
    return Promise.reject(error);
});

app.mount('#app')
