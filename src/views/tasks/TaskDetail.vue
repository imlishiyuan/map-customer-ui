<script setup lang="ts">

import { Button, Form, App, FormItem, Input, Textarea, SelectOption, Select, Row, Col, Modal, Table, Tag, Space, RangePicker, Avatar, Popconfirm, Descriptions, DescriptionsItem, Image, DatePicker, Upload } from 'ant-design-vue';
import { LockOutlined } from '@ant-design/icons-vue';
import { computed, inject, onMounted, reactive, ref } from 'vue';

import type { FormInstance, TableColumnsType } from 'ant-design-vue';
import type { AxiosStatic } from 'axios'

const { message } = App.useApp()

const axios: AxiosStatic | undefined = inject("axios")
const formRef = ref<FormInstance>();

const loading = ref(false)

const form = ref({
    pageNum:1,
    pageSize:10
})

const header = ref<TableColumnsType>([
    {
        title: '名称',
        dataIndex: 'name',
        key: 'name',
    },
    {
        title: '描述',
        dataIndex: 'content',
        key: 'content',
    },
    {

        title: '角色',
        dataIndex: 'role',
        key: 'role',
    },
    {
        title: '目标角色',
        dataIndex: 'targetRole',
        key: 'targetRole',
    },
    {
        title: '封面',
        dataIndex: 'cover',
        key: 'cover',
        width:150
    },
    {
        title: '开始时间',
        dataIndex: 'startTime',
        key: 'startTime',
    },
    {
        title: '结束时间',
        dataIndex: 'endTime',
        key: 'endTime',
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

function search() {
    if (loading.value) {
        return
    }
    loading.value = true
    axios?.post("/activity/listNotice", form.value).then(response => {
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
        loading.value = false
    })
}

onMounted(() => {
    search()
})

const globalNotice = ref({
    role:"",
    targetRole:"",
    name:"",
    content:"",
    cover:"",
    startTime:"",
    endTime:"",
})


const inOp = ref(false)

function del(item:any){
    if(inOp.value){
        return
    }
    inOp.value = true
    axios?.get("/activity/delNotice",{
        params:{
            id:item.id
        }
    }).then(resp =>{
        if(resp.data.code == 200){
            message.success("操作成功")
            search()
        }else{
            message.error(resp.data.msg)
        }
    }).catch(e => {
        message.success("操作失败")
    }).finally(()=>{
        inOp.value = false
    })
}

const showAdd = ref(false)


const REXP = /^[a-zA-Z0-9_]{2,}$/

function add(){
    if(inOp.value){
        return
    }
    if(!REXP.test(globalNotice.value.role)){
        message.error("角色码错误")
        return
    }
    if(!REXP.test(globalNotice.value.targetRole)){
        message.error("目标角色码错误")
        return
    }

    if(globalNotice.value.name.length < 2){
        message.error("活动名称错误")
        return
    }
    if(globalNotice.value.content.length < 2){
        message.error("活动内容错误")
        return
    }
    if(!globalNotice.value.cover.startsWith(base_file_url)){
        message.error("请上传封面")
        return
    }

    globalNotice.value.startTime = timeRange.value[0]
    globalNotice.value.endTime = timeRange.value[1]
    if(globalNotice.value.startTime.length < 2){
        message.error("请选择时间")
        return
    }
    if(globalNotice.value.endTime.length < 2){
        message.error("请选择时间")
        return
    }

    inOp.value = true
    axios?.post("/activity/addNotice",globalNotice.value).then(resp =>{
        if(resp.data.code == 200){
            message.success("操作成功")
            showAdd.value = false
            search()
        }else{
            message.error(resp.data.msg)
        }
    }).catch(e => {
        message.error("操作失败")
    }).finally(()=>{
        inOp.value = false
    })
}

const timeRange = ref<[string, string]>(['', ''])


const qiniup = "//up-z2.qiniup.com/"
const base_file_url = "//file.liganma.com/"

function handleChange(info: any) {
    const status = info.file.status;
    if (status !== 'uploading') {
        // console.log("uploading!!");
    }
    if (status !== 'removed') {
        // console.log("removed!!");
    }
    if (status === 'done') {
        // console.log("done!!");
        info.file.key = info.file.response.key
        info.file.url = base_file_url + info.file.key
        globalNotice.value.cover = info.file.url
        message.success(`${info.file.name} 文件上传完成`);
    }
    if (status === 'error') {
        // console.log("error!!");
        message.error(`${info.file.name} 文件上传失败`);
    }
}


function handleUploadData(data: File){

    let fileExtend = data.type.replace("image/", "")
    let result = axios?.get("/file/generateKey", {
        params: {
            extend: fileExtend
        }
    }).then(resp => {
        if (resp.data.code != 200) {
            message.error("token生成失败")
            return
        }
        const data = resp.data.data

        return {
            key: data.fileName,
            token: data.token
        }
    })
    return result;
}
const coverList = ref<Array<any>>([])

    function pageChange(pagination:any){
    form.value.pageNum = pagination.current
    form.value.pageSize = pagination.pageSize
    search()
}

</script>

<template>
    <Table :columns="header" :data-source="list" :pagination="{current:form.pageNum, pageSize:form.pageSize,total:total,}" @change="pageChange">
        <template #title>
            <Space>
                <Button type="primary" @click="showAdd = true">添加通知</Button>
            </Space>
        </template>
        <template #bodyCell="{ column, record }">

            <template v-if="column.key === 'cover'">
                <Image :src="record[column.key]"  width="100%"/>
            </template>

            <template v-if="column.key === 'action'">
                <Space>
                    <Popconfirm title="确认删除吗？" ok-text="确认" cancel-text="取消" @confirm="del(record)">
                        <Button type="primary">
                            删除
                        </Button>
                    </Popconfirm>                    
                </Space>
            </template>
        </template>
    </Table>    

</template>


<style scoped></style>
