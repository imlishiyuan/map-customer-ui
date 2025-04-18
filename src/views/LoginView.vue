<script setup lang="ts">
// 登录页
import { Button, Form, FormItem, Input, InputPassword, Avatar, Card, CardMeta, TabPane, Tabs, App, QRCode, Alert } from 'ant-design-vue';
import type { FormInstance } from 'ant-design-vue';
import { UserOutlined, LockOutlined } from '@ant-design/icons-vue';
import { inject, onMounted, ref } from 'vue';
import logo from '@/assets/android-chrome-192x192.png'

import type { AxiosStatic } from 'axios'
import useUser from '@/stores/user'

import { useRouter } from 'vue-router';

const activeTab = ref('password')
const formRef = ref<FormInstance>();
const passwordVisiable = ref(false)
const loading = ref(false)
const onlogin = ref(false)
const axios: AxiosStatic | undefined = inject("axios")

const user = useUser()

const router = useRouter()



const { message } = App.useApp();

const form = ref({
    ak: ""
})



function login(d: any) {
    if (onlogin.value) {
        return
    }
    onlogin.value = true
    // 密码登录
    axios?.post('ak/login', {
        ak: form.value.ak,
    }).then(response => {
        const data = response.data
        if (data.code == 200) {
            user.user = data.data
            message.success('登录成功，正在跳转到首页')
            router.replace("/")
            return
        } else {
            message.error('登录错误，请稍后重试')
        }
    }).catch(data => {
        message.error('登录错误，请稍后重试')
    }).finally(() => {
        onlogin.value = false
    })
}


onMounted(() => {
    volidInfo()
})

function volidInfo() {
    axios?.get("ak/me").then(resp => {
        if (resp.data.code == 200) {
            message.success("已登录，自动进入系统")
            router.push("/")
        }
    })
}


</script>

<template>
    <Alert message="今日更新" :description="'今日已更新' + (Math.floor(Math.random() * 10000) + 1) + '条数据，共有2亿条以上数据'" type="success"
        show-icon closable></Alert>
    <div class="login">
        <div class="login-form">
            <Card :bordered="false">

                <template #title>
                    <span class="header-title">AI地图获客</span>
                </template>

                <CardMeta class="login-title">
                    <template #avatar class="login-avatar">
                        <Avatar shape="square" :size="64" :src="logo"></Avatar>
                    </template>
                </CardMeta>
                <Tabs v-model:active-key="activeTab" centered>
                    <TabPane key="password">
                        <Form class="login-pane" ref="formRef" @finish="login" :model="form" name="password"
                            :label-col="{ span: 6 }" :wrapperCol="{ span: 14 }">
                            <FormItem label="授权码" name="ak"
                                :rules="[{ required: true, pattern: /^[a-zA-Z0-9-]{3,1024}$/, message: '请输入正确的授权码' }]">
                                <InputPassword v-model:visible="passwordVisiable" v-model:value="form.ak">
                                    <template #prefix>
                                        <LockOutlined />
                                    </template>
                                </InputPassword>
                            </FormItem>
                            <FormItem :wrapper-col="{ span: 14, offset: 6 }">
                                <Button type="primary" html-type="submit" block :loading="onlogin">
                                    确认进入
                                </Button>
                            </FormItem>
                            <div class="ak">
                                <a href="/desc" target="_blank">原理和操作说明</a>
                                <a href="/price" target="_blank">获取授权码</a>
                            </div>
                        </Form>
                    </TabPane>
                </Tabs>
            </Card>
        </div>
    </div>
</template>

<style>
.ant-card-meta-avatar {
    padding-inline-end: 0px !important;
}
</style>

<style scoped>
.ak {
    width: 100%;
    display: flex;
    flex-direction: row;
    align-items: flex-start;
    justify-content: flex-end;
    align-content: flex-start;
    flex-wrap: nowrap;
    gap: 14px;
}

.login {
    display: flex;
    width: 100%;
    height: 100vh;
    background: linear-gradient(to right, rgb(15, 32, 39), rgb(32, 58, 67), rgb(44, 83, 100));
    justify-content: center;
    align-content: center;
    align-items: center;

}

.login-form {
    width: 560px;
}

.login-title {
    width: 100%;
    display: flex;
    align-items: center;
    align-content: center;
    justify-content: center;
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

.code {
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
