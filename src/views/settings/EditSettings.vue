<script setup lang="ts">

import { Button, Form, App, FormItem, Row, Col, InputNumber, Upload, Space } from 'ant-design-vue';
import { inject, onMounted, ref } from 'vue';
import { UploadOutlined } from '@ant-design/icons-vue';
import type { FormInstance } from 'ant-design-vue';
import type { AxiosStatic } from 'axios'
import { useRouter } from 'vue-router';
import useUser from "@/stores/user"

const user = useUser();

const { message } = App.useApp()

const axios: AxiosStatic | undefined = inject("axios")
const formRef = ref<FormInstance>();

const loading = ref(false)

const form = ref({
    akTask: 3,
    taskRate: 300,
    tempAk: 1,
    tempAkExpired: 1,
    tempAkMaxTask: 1,
    tempAkTask: 1,
})


onMounted(() => {
    topConfig()
})

function topConfig() {
    axios?.get("ak/topConfig").then(resp => {
        if (resp.data.code == 200) {
            form.value = resp.data.data
        } else {
            message.error(resp.data.msg)
        }
    }).catch(e => {
        message.error("获取最新配置失败")
    })
}


function saveConfig() {

    if (loading.value) {
        return
    }
    loading.value = true
    axios?.post("ak/saveConfig", form.value).then(resp => {
        if (resp.data.code == 200) {
            form.value = resp.data.data
            message.success("配置已保存")
        } else {
            message.error(resp.data.msg)
        }
    }).catch(e => {
        message.error("配置保存失败")
    }).finally(() => {
        loading.value = false
    })
}
const router = useRouter()

function back() {
    router.back()
}


import type { UploadChangeParam } from 'ant-design-vue';

const handleChange = (info: UploadChangeParam) => {
    if (info.file.status !== 'uploading') {
        console.log(info.file, info.fileList);
    }
    if (info.file.status === 'done') {
        message.success(`${info.file.name} 文件上传成功`);
    } else if (info.file.status === 'error') {
        message.error(`${info.file.name} 文件上传失败.`);
    }
};

const poiFile = ref([]);

const poiUploadUrl = import.meta.env.VITE_BASE_URL + "amap/importCat"

const addressFile = ref([]);

const addressUploadUrl = import.meta.env.VITE_BASE_URL + "amap/importAddress"

const headers = {
    token: user.user.token,
};




</script>

<template>
    <Form ref="formRef" :label-col="{ span: 8 }" @finish="saveConfig" :model="form" name="basic">
        <Row :gutter="24">
            <Col :offset="6" :span="12">
            <FormItem label="正式授权的并行任务数" name="akTask" :rules="[{ required: true }]">
                <InputNumber v-model:value="form.akTask" :min="1" :max="30"></InputNumber>
            </FormItem>
            </Col>
        </Row>
        <Row :gutter="24">
            <Col :offset="6" :span="12">
            <FormItem label="多少毫秒调用一次平台接口" name="taskRate" :rules="[{ required: true }]">
                <InputNumber v-model:value="form.taskRate" :min="300" :max="60000"></InputNumber>
            </FormItem>
            </Col>
        </Row>

        <Row :gutter="24">
            <Col :offset="6" :span="12">
            <FormItem label="最大临时授权数" name="tempAk" :rules="[{ required: true }]">
                <InputNumber v-model:value="form.tempAk" :min="1" :max="30"></InputNumber>
            </FormItem>
            </Col>
        </Row>

        <Row :gutter="24">
            <Col :offset="6" :span="12">
            <FormItem label="临时授权多少天过期" name="tempAkExpired" :rules="[{ required: true }]">
                <InputNumber v-model:value="form.tempAkExpired" :min="1" :max="7"></InputNumber>
            </FormItem>
            </Col>
        </Row>

        <Row :gutter="24">
            <Col :offset="6" :span="12">
            <FormItem label="临时授权最大可提交任务数量" name="tempAkMaxTask" :rules="[{ required: true }]">
                <InputNumber v-model:value="form.tempAkMaxTask" :min="1" :max="30"></InputNumber>
            </FormItem>
            </Col>
        </Row>
        <Row :gutter="24">
            <Col :offset="6" :span="12">
            <FormItem label="临时授权最大并行任务数量" name="tempAkTask" :rules="[{ required: true }]">
                <InputNumber v-model:value="form.tempAkTask" :min="1" :max="3"></InputNumber>
            </FormItem>
            </Col>
        </Row>

        <Row :gutter="24">
            <Col :offset="6" :span="6">
            <FormItem>
                <Button type="primary" html-type="submit" :loading="loading">
                    保存
                </Button>
            </FormItem>
            </Col>
            <Col :span="6">
            <FormItem>
                <Button type="primary" @click="back">
                    返回
                </Button>
            </FormItem>
            </Col>
        </Row>
    </Form>
    <Space>
        <Upload accept=".xls,.xlsx" :multiple="false" :maxCount="1" v-model:file-list="poiFile" name="file" :action="poiUploadUrl"
            :headers="headers" @change="handleChange">
            <Button>
                <UploadOutlined></UploadOutlined>
                上传POI表格
            </Button>
        </Upload>

        <Upload accept=".xls,.xlsx" :multiple="false" :maxCount="1" v-model:file-list="addressFile" name="file" :action="addressUploadUrl"
            :headers="headers" @change="handleChange">
            <Button>
                <UploadOutlined></UploadOutlined>
                上传Address表格
            </Button>
        </Upload>
    </Space>

</template>


<style scoped></style>
