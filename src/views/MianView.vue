<script setup lang="ts">
import { Layout, LayoutHeader,LayoutContent, LayoutFooter,  Avatar, message, Button ,Tooltip} from 'ant-design-vue'
import { SettingOutlined,LogoutOutlined  } from '@ant-design/icons-vue';

import type {AxiosStatic} from 'axios'
import { ref ,h,inject, onMounted} from 'vue';
import { useRoute, useRouter } from 'vue-router';
import useUser from '@/stores/user';
import logo from '@/assets/android-chrome-192x192.png'


const axios: AxiosStatic | undefined = inject("axios")
// 框架页
const itemName = ref("")
const me = useUser()

const showSettingBtn = ref(false)

const router = useRouter()
const route = useRoute()

onMounted(()=>{
    
    volidInfo()

    init()
})

function volidInfo(){
    axios?.get("ak/me").then(resp=>{
        if(resp.data.code == 200){
            me.user= resp.data.data
            showSettingBtn.value = me.user.admin!=undefined ? me.user.admin : false
        }else{
            // 未登录
            message.error("未授权")
            router.push("/login")
        }
    }).catch(e=>{
        message.error("未授权")
        router.push("/login")
    })
}

function init(){
    itemName.value= route.meta.title as string
    router.beforeEach((to,from,next)=>{
        itemName.value= to.meta.title as string
        next()
    })
}


function goSettings(){
    router.push({
        path:"/settings"
    })
}

function goHome(){
    router.push({
        path:"/"
    })
}

function logout(){
    axios?.get("ak/logout").then(resp=>{
        router.push({
            path:"/login"
        })
    })
}


</script>

<template>
    <!-- 侧栏 -->
    <Layout class="main">
        <LayoutHeader class="main-header">
            <div class="header">
                <div class="page-path" @click="goHome">
                    <Avatar size="large" shape="square" :src="logo"></Avatar>
                    {{itemName}}
                </div>


                <div class="page-user">
                    <div class="user-info">
                        <span class="user-info-name">{{me.user.name}}</span>
                        <span class="user-info-expired">过期时间：{{me.user.expired}}</span>
                    </div>
                    <Tooltip title="设置" v-if="showSettingBtn">
                        <Button shape="circle" :icon="h(SettingOutlined)" @click="goSettings" ></Button>
                    </Tooltip>

                    <Tooltip title="退出登录">
                        <Button shape="circle" :icon="h(LogoutOutlined)" @click="logout" ></Button>
                    </Tooltip>
                </div>
            </div>
        </LayoutHeader>
        
        <LayoutContent class="page-content">
            <RouterView></RouterView>
        </LayoutContent>
        
        <LayoutFooter style="text-align: center">
            Courier ©{{new Date().getFullYear()}} Created by liganma
        </LayoutFooter>
    </Layout>
</template>

<style scoped>
.main {
    min-height: 100vh;
}

.logo {
    height: 64px;
    background-color: #efe8e8;
    display: flex;
    justify-content: center;
    align-items: center;
}
.main-header{
    background: #f5f5f5; 
    padding: 0;
}
.main-header .header{
    display: flex;
    flex-direction: row;
    flex-wrap: nowrap;
    justify-content: space-between;
}


.page-path{
    cursor: pointer;
    height: 100%;
    text-align: center;
    padding: 0px 24px;
    font-weight: bold;
    gap: 12px;
    display: flex;
    flex-direction: row;
    align-items: center;
}

.page-user{
    text-align: center;
    padding: 0px 24px;
    font-weight: bold;
    gap: 12px;
    display: flex;
    flex-direction: row;
    align-items: center;
}

.user-info{
    display: flex;
    line-height: normal;
    font-weight: normal;
    flex-direction: column;
    flex-wrap: nowrap;
    align-content: center;
    justify-content: center;
    align-items: center;
}

.user-info-name,.user-info-expired{
    line-height: normal;
}

.user-info-expired{
    font-weight: bold;
    color: #0098e9;
}

.page-content{
    margin: 0px 16px; 
    padding: 24px; 
    background: #fff; 
    min-height: 280px;
    overflow-y: auto;
    overscroll-behavior: contain;
    max-height: calc(100vh - 134px);

}
</style>
