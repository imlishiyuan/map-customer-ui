<script setup lang="ts">

import { Button, Form, App, FormItem, Row, Col, InputNumber, Upload, Space, Drawer, Table, Popconfirm, Input, Modal, TypographyText } from 'ant-design-vue';
import { inject, onMounted, ref } from 'vue';
import { UploadOutlined } from '@ant-design/icons-vue';
import type { FormInstance, TableColumnsType } from 'ant-design-vue';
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

    search()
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


const openSettings = ref(false)


const searchCondition = ref({
    id: "",
    name: "",
    pageNum: 1,
    pageSize: 10
})


const header = ref<TableColumnsType>([
    {
        title: '名称',
        dataIndex: 'name',
        key: 'name',
    },
    {
        title: 'ID',
        dataIndex: 'id',
        key: 'id',
    },
    {

        title: 'access key',
        dataIndex: 'ak',
        key: 'ak',
    },
    {
        title: '是否临时授权',
        dataIndex: 'temp',
        key: 'temp',
    },
    {
        title: '过期时间',
        dataIndex: 'expired',
        key: 'expired'
    },
    {

        title: '创建时间',
        dataIndex: 'createTime',
        key: 'createTime',
    },
    {
        title: '操作',
        dataIndex: 'action',
        fixed: 'right',
        key: 'action',
    },
])

const list = ref<any[]>([]);

const total = ref(0)

const searchLoading = ref(false)

function search() {
    if (searchLoading.value) {
        return
    }
    searchLoading.value = true
    axios?.post("/ak/list", searchCondition.value).then(response => {
        const data = response.data
        if (data.code == 200) {
            list.value = data.data.list
            total.value = Number(data.data.total)
        } else {
            message.error("数据获取失败")
        }
    }).catch(() => {
        message.error('数据获取失败')
    }).finally(() => {
        searchLoading.value = false
    })
}

onMounted(() => {
    search()
})


function pageChange(pagination: any) {
    searchCondition.value.pageNum = pagination.current
    searchCondition.value.pageSize = pagination.pageSize
    search()
}

const onDel = ref(false)


function del(record: any) {

    if (onDel.value) {
        return
    }

    onDel.value = true

    axios?.get("ak/deleteAccessKey?id=" + record.id).then(resp => {
        if (resp.data.code == 200) {
            record.del = resp.data.data.del
            message.success("已删除")
            search()
        } else {
            message.error(resp.data.msg)
        }
    }).catch(e => {
        message.error("删除出错")
    }).finally(() => {
        onDel.value = false
    })
}

const ak = ref({
    open: false,
    ak: "",
    expired: "",
    name: ""
})


function getAk(type:string) {

    // if (ak.value.ak.length > 2) {
    //     ak.value.open = true
    //     return
    // }

    if (loading.value) {
        return
    }
    loading.value = true

    axios?.get("ak/generateAccessKey/"+type).then(resp => {
        if (resp.data.code == 200) {
            ak.value = resp.data.data
            ak.value.open = true
        } else {
            message.error(resp.data.msg)
        }
    }).finally(() => {
        loading.value = false
    })
}


function updateExpired(ak:any,type:string) {
    if (onDel.value) {
        return
    }

    onDel.value = true

    axios?.get("ak/updateExpired?type="+type+"&id="+ak.id).then(resp => {
        if (resp.data.code == 200) {
            message.success("过期时间已经延长")
            search()
        } else {
            message.error(resp.data.msg)
        }
    }).finally(() => {
        onDel.value = false
    })
}

function ok(){
    ak.value.open = false
    search()
}

</script>

<template>

    <Drawer v-model:open="openSettings" title="站点设置" placement="left" width="560px">
        <Form ref="formRef" :label-col="{ span: 12 }" @finish="saveConfig" :model="form" name="basic">
            <Row :gutter="12">
                <Col :span="24">
                <FormItem label="正式授权的并行任务数" name="akTask" :rules="[{ required: true }]">
                    <InputNumber v-model:value="form.akTask" :min="1" :max="30"></InputNumber>
                </FormItem>
                </Col>
            </Row>
            <Row :gutter="24">
                <Col :span="24">
                <FormItem label="多少毫秒调用一次平台接口" name="taskRate" :rules="[{ required: true }]">
                    <InputNumber v-model:value="form.taskRate" :min="300" :max="60000"></InputNumber>
                </FormItem>
                </Col>
            </Row>

            <Row :gutter="24">
                <Col :span="24">
                <FormItem label="最大临时授权数" name="tempAk" :rules="[{ required: true }]">
                    <InputNumber v-model:value="form.tempAk" :min="1" :max="30"></InputNumber>
                </FormItem>
                </Col>
            </Row>

            <Row :gutter="24">
                <Col :span="24">
                <FormItem label="临时授权多少天过期" name="tempAkExpired" :rules="[{ required: true }]">
                    <InputNumber v-model:value="form.tempAkExpired" :min="1" :max="7"></InputNumber>
                </FormItem>
                </Col>
            </Row>

            <Row :gutter="24">
                <Col :span="24">
                <FormItem label="临时授权最大可提交任务数量" name="tempAkMaxTask" :rules="[{ required: true }]">
                    <InputNumber v-model:value="form.tempAkMaxTask" :min="1" :max="30"></InputNumber>
                </FormItem>
                </Col>
            </Row>
            <Row :gutter="24">
                <Col :span="24">
                <FormItem label="临时授权最大并行任务数量" name="tempAkTask" :rules="[{ required: true }]">
                    <InputNumber v-model:value="form.tempAkTask" :min="1" :max="3"></InputNumber>
                </FormItem>
                </Col>
            </Row>

            <Row :gutter="24">
                <Col :span="4">
                <FormItem>
                    <Button type="primary" html-type="submit" :loading="loading">
                        保存
                    </Button>
                </FormItem>
                </Col>
                <Col :span="4">
                <FormItem>
                    <Button @click="openSettings = false">
                        关闭
                    </Button>
                </FormItem>
                </Col>
            </Row>
        </Form>

        <Row gutter="12">
            <Col>
            <Upload accept=".xls,.xlsx" :multiple="false" :maxCount="1" v-model:file-list="poiFile" name="file"
                :action="poiUploadUrl" :headers="headers" @change="handleChange">
                <Button>
                    <UploadOutlined></UploadOutlined>
                    上传POI表格
                </Button>
            </Upload>
            </Col>
            <Col>
            <Upload accept=".xls,.xlsx" :multiple="false" :maxCount="1" v-model:file-list="addressFile" name="file"
                :action="addressUploadUrl" :headers="headers" @change="handleChange">
                <Button>
                    <UploadOutlined></UploadOutlined>
                    上传Address表格
                </Button>
            </Upload>
            </Col>
        </Row>
    </Drawer>




    <Table :columns="header" :data-source="list"
        :pagination="{ current: searchCondition.pageNum, pageSize: searchCondition.pageSize, total: total, }"
        @change="pageChange">
        <template #title>
            <Space>
                <FormItem>
                    <Button type="primary" @click="openSettings = true">打开设置</Button>
                </FormItem>
                <FormItem>
                    <Button @click="back">返回上一页</Button>
                </FormItem>
                <FormItem>
                    <Popconfirm title="确认生成吗？" ok-text="确认" cancel-text="取消" @confirm="getAk('m')">
                        <Button type="primary">生成月度授权码</Button>
                    </Popconfirm>
                </FormItem>

                <FormItem>
                    <Popconfirm title="确认生成吗？" ok-text="确认" cancel-text="取消" @confirm="getAk('y')">
                        <Button type="primary">生成年度授权码</Button>
                    </Popconfirm>
                </FormItem>

                <FormItem label="id">
                    <Input v-model:value="searchCondition.id" placeholder="ID"></Input>
                </FormItem>

                <FormItem label="名称">
                    <Input v-model:value="searchCondition.name" placeholder="名称"></Input>
                </FormItem>

                <FormItem>
                    <Button type="primary" @click="search">查询</Button>
                </FormItem>

            </Space>

        </template>
        <template #bodyCell="{ column, record }">

            <template v-if="column.key === 'temp'">
                {{ record.temp ? "是" : "否" }}
            </template>

            <template v-if="column.key === 'action'">
                <Space>

                    <Popconfirm title="确认延长一月吗？" ok-text="确认" cancel-text="取消" @confirm="updateExpired(record,'m')">
                        <Button type="primary" v-show="!record.del" :loading="onDel">
                            延长一月
                        </Button>
                    </Popconfirm>

                    <Popconfirm title="确认延长一年吗？" ok-text="确认" cancel-text="取消" @confirm="updateExpired(record,'y')">
                        <Button type="primary" v-show="!record.del" :loading="onDel">
                            延长一年
                        </Button>
                    </Popconfirm>

                    <Popconfirm title="确认删除吗？" ok-text="确认" cancel-text="取消" @confirm="del(record)">
                        <Button type="primary" v-show="!record.del" :loading="onDel">
                            删除
                        </Button>
                    </Popconfirm>
                </Space>
            </template>
        </template>
    </Table>

    <Modal v-model:open="ak.open" :maskClosable="false" ok-text="好的" @ok="ok" :title="ak.name">

        <p>授权码：<TypographyText code>{{ ak.ak }}</TypographyText>
        </p>
        <p>
            过期时间：{{ ak.expired }}
        </p>
    </Modal>


</template>


<style scoped></style>
