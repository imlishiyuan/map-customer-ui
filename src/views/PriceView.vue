<script setup lang="ts">
// 登录页
import { Button, Card, App, Modal, Image,TypographyText, Tooltip } from 'ant-design-vue';
import { h, inject, ref } from 'vue';
import type { AxiosStatic } from 'axios'
import { BackwardOutlined } from '@ant-design/icons-vue';
import code from '@/assets/images/qrcode.png'
import { useRouter } from 'vue-router';

const axios: AxiosStatic | undefined = inject("axios")

const router = useRouter()

const { message } = App.useApp();

const qrcode = ref({
    open: false
})

const loading = ref(false)

const tempAk = ref({ 
    open:false,
    ak: "",
    expired: "",
    name: ""
})


function getFreeAk() {

    if(tempAk.value.ak.length > 2){
        tempAk.value.open = true
        return
    }

    if(loading.value){
        return
    }
    loading.value = true

    axios?.get("ak/generateTampAccessKey").then(resp => {
        if (resp.data.code == 200) {
            tempAk.value= resp.data.data
            tempAk.value.open = true
        } else {
            message.error(resp.data.msg)
        }
    }).finally(()=>{
        loading.value = false
    })
}




function showQrcode() {
    qrcode.value.open = true
}

function goLogin(){
    window.open("/login")
}

function goBack(){
    router.push({
        path:"/login"
    })
}

</script>

<template>
    <div class="price">
        <div class="header">
            <Tooltip title="返回登录"><Button shape="circle" :icon="h(BackwardOutlined)" @click="goBack"></Button></Tooltip>
        </div>

        <Card class="plan">
            <template #title>
                <span class="header-title">临时授权</span>
            </template>

            <ul>
                <li class="highlight">免费</li>
                <li>每天发放临时授权只有一个</li>
                <li>临时授权只能使用一天</li>
                <li>临时授权只能提交一个任务</li>
                <li>任务优先低</li>
            </ul>

            <template #actions>
                <Button type="primary" @click="getFreeAk" :loading="loading">
                    免费获取
                </Button>
            </template>
        </Card>

        <Card class="plan">

            <template #title>
                <span class="header-title">包月授权</span>
            </template>

            <ul>
                <li>价格：500元/月</li>
                <li class="highlight">可以提交无限任务</li>
                <li class="highlight">同时可以执行三个任务</li>
                <li class="highlight">一年使用期限</li>
                <li class="highlight">任务优先执行</li>
            </ul>

            <template #actions>
                <Button type="primary" @click="showQrcode">
                    获取授权
                </Button>
            </template>
        </Card>

        <Card class="plan">

            <template #title>
                <span class="header-title">年度授权</span>
            </template>

            <ul>
                <li>价格：<TypographyText delete>6000元/年</TypographyText> <TypographyText type="danger">3500元/年</TypographyText> </li>
                <li class="highlight">可以提交无限任务</li>
                <li class="highlight">同时可以执行三个任务</li>
                <li class="highlight">一年使用期限</li>
                <li class="highlight">任务优先执行</li>
            </ul>

            <template #actions>
                <Button type="primary" @click="showQrcode">
                    获取授权
                </Button>
            </template>
        </Card>
    </div>

    <Modal v-model:open="tempAk.open" :maskClosable="false" ok-text="去登录" @ok="goLogin" :title="tempAk.name" >

        <p>授权码：<TypographyText code>{{tempAk.ak}}</TypographyText></p>
        <p>
            过期时间：{{ tempAk.expired }}
        </p>
    </Modal>

    <Modal v-model:open="qrcode.open" title="请加我微信" @ok="qrcode.open = false" :width="360">
        <p>加我微信获取授权</p>
        <p>
            <Image :src="code" />
        </p>
    </Modal>
</template>

<style scoped>
.price {
    display: flex;
    width: 100%;
    height: 100vh;
    background: linear-gradient(to right, rgb(15, 32, 39), rgb(32, 58, 67), rgb(44, 83, 100));
    justify-content: center;
    align-content: center;
    align-items: center;
    gap: 16px;
}

.plan {
    width: 300px;
}

.highlight {
    color: #5552c7;
    font-weight: bolder;
}

.header-title {
    display: flex;
    text-align: center;
    font-size: large;
    font-weight: bold;
    flex-direction: column;
    align-items: center;
    align-content: center;
    justify-content: center;
}
</style>
