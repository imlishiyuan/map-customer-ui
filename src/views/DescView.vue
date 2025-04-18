<script setup lang="ts">
// 登录页
import { Button, Card, App, Modal, Image,TypographyText, Tooltip, TypographyParagraph,TypographyTitle } from 'ant-design-vue';
import { BackwardOutlined } from '@ant-design/icons-vue';
import { h, inject, ref } from 'vue';
import type { AxiosStatic } from 'axios'

import addtask from "@/assets/images/desc/addtask.png"
import auth from "@/assets/images/desc/auth.png"
import login from "@/assets/images/desc/login.png"
import download from "@/assets/images/desc/download.png"
import content from "@/assets/images/desc/content.png"

import code from '@/assets/images/qrcode.png'
import { useRouter } from 'vue-router';

const axios: AxiosStatic | undefined = inject("axios")

const router = useRouter()

const { message } = App.useApp();


function goPrice() {
    window.open("/price")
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
        <main class="main">
            <TypographyParagraph>
                <TypographyTitle :level="4">操作说明</TypographyTitle>
                <TypographyText>
                    <li>首先你需要获取授权<Button type="primary" @click="goPrice">点击去获取授权</Button></li>
                </TypographyText>
                <Image :src="auth"></Image>
                <TypographyText>
                    <li>获取授权之后填写授权码，进入系统</li>
                </TypographyText>
                <Image :src="login"></Image>
                <TypographyText>
                    <li>进入之后添加抓取任务</li>
                </TypographyText>
                <Image :src="addtask"></Image>
                <TypographyText>
                    <li>完成后可下载文件</li>
                </TypographyText>
                <Image :src="download"></Image>
                <TypographyText>
                    <li>文件内容如下</li>
                </TypographyText>
                <Image :src="content"></Image>
                <TypographyText>
                    说明：
                    <li>点击地图位置可以查看每个条目所在的具体地图位置</li>
                    <li>内容包括名称、联系方式、评分、楼层、人均消费、官网、类目、图片等等信息</li>
                </TypographyText>
            </TypographyParagraph>
            <TypographyParagraph>
                <TypographyTitle :level="4">原理</TypographyTitle>
                <TypographyText>
                    地图上可以查询各个地区的信息，每个具体地点的信息也可以查看，可以获取数据。通过接入AI模拟人的操作，获取到获得具体页面之后再通过AI OCR读取页面信息，整理成条目。
                </TypographyText>
            </TypographyParagraph>
        </main>
    </div>
</template>

<style scoped>
.price {
    display: flex;
    flex-direction: column;
    width: 100%;
    min-height: 100vh;
    background: linear-gradient(to right, rgb(15, 32, 39), rgb(32, 58, 67), rgb(44, 83, 100));
    justify-content: start;
    align-content: center;
    align-items: center;
}
.header{
    padding: 0px 12px;
    box-sizing: border-box;
    display: flex;
    width: 100vw;
    height: 64px;
    background: #ffffff;
    flex-direction: row;
    align-content: center;
    align-items: center;
    justify-content: flex-start;
    flex-wrap: nowrap;
    padding: 0px 12px;
}

.main{
    height: calc(100vh - 64px);
    overflow-y: scroll;
    display: flex;
    flex-direction: column;
    align-content: flex-start;
    flex-wrap: nowrap;
    align-items: flex-start;
    padding: 12px;
    justify-content: flex-start;
    width: 720px;
    background: whitesmoke;
    box-sizing: border-box;
}
</style>
