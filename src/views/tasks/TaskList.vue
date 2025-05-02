<script setup lang="ts">

import { Button, Form, App, FormItem, Input, SelectOption, Select, Row, Col, Modal, Table, Tag, Space, RangePicker, Avatar, Popconfirm, Descriptions, DescriptionsItem, Image, DatePicker, Upload, Cascader, Switch } from 'ant-design-vue';
import { CheckCircleOutlined, CloseCircleOutlined, LockOutlined, SyncOutlined } from '@ant-design/icons-vue';
import { computed, inject, onMounted, reactive, ref } from 'vue';

import type { CascaderProps,FormInstance, TableColumnsType } from 'ant-design-vue';
import type { AxiosStatic } from 'axios'
import useUser from '@/stores/user'
import router from '@/router';
import type { ShowSearchType } from 'ant-design-vue/es/vc-cascader';

const TaskStatus = {
    running: "正在抓取",
    finished: "已完成",
    failed: "抓取失败",
}

const { message } = App.useApp()

const axios: AxiosStatic | undefined = inject("axios")
const formRef = ref<FormInstance>();

const loading = ref(false)

const form = ref({
    city: "",
    types: "",
    keywords: "",
    status: "",
    searchTypes:[],
    searchAddress:[],
    pageNum: 1,
    pageSize: 10
})


const allCat = ref<CascaderProps['options']>([])

const allAddress = ref<CascaderProps['options']>([])


const header = ref<TableColumnsType>([
    {
        title: '关键字',
        dataIndex: 'keywords',
        key: 'keywords',
    },
    {
        title: '所属类目',
        dataIndex: 'typesName',
        key: 'typesName',
    },
    {
        title: '目标区县',
        dataIndex: 'districtName',
        key: 'districtName',
    },
    {

        title: '目标城市',
        dataIndex: 'cityName',
        key: 'cityName',
    },
    
    {
        title: '目标省份',
        dataIndex: 'provinceName',
        key: 'provinceName',
    },
    {
        title: '状态',
        dataIndex: 'status',
        key: 'status'
    },
    {

        title: '密码',
        dataIndex: 'password',
        key: 'password',
    },

    {
        title: '失败信息',
        dataIndex: 'error',
        key: 'error',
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
    let city = ""
    if(form.value.searchAddress && form.value.searchAddress.length > 0){
        if(form.value.searchAddress.length > 2){
            city = form.value.searchAddress[1]
        }else{
            city = form.value.searchAddress[0]
        }
    }
    
    form.value.city = city

    let types = "" 

    if(form.value.searchTypes && form.value.searchTypes.length > 0){
        types= form.value.searchTypes[form.value.searchTypes.length -1]
    }
    
    form.value.types = types
    

    
    
    
    if (loading.value) {
        return
    }
    loading.value = true
    axios?.post("/task/list", form.value).then(response => {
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

function initData(){
    axios?.get("amap/address").then(d=>{
        if(d.data.code == 200){
            allAddress.value = d.data.data
        }else{
            message.error("初始化地址失败")
        }
    })

    axios?.get("amap/cat").then(d=>{
        if(d.data.code == 200){
            allCat.value = d.data.data
        }else{
            message.error("初始化类目失败")
        }
    })
}

const catFilter: ShowSearchType['filter'] = (inputValue, path) => {
  return path.some(option => option.cat.toLowerCase().indexOf(inputValue.toLowerCase()) > -1);
};

const addressFilter: ShowSearchType['filter'] = (inputValue, path) => {
  return path.some(option => option.name.toLowerCase().indexOf(inputValue.toLowerCase()) > -1);
};

onMounted(() => {
    initData()
    search()
})

const taskInfo = ref({
    needBigCat:false,
    keywords: "",
    types: "",
    typesName: "",
    district:"",
    districtName:"",
    city: "",
    cityName: "",
    province: "",
    provinceName: "",
})

const suggest = ["美食","酒店","景点","小区","充电站"]


const addTaskAddress = ref<string[]>([])

const addTaskTypes = ref<string[]>([])

const showAdd = ref(false)

const onAdd = ref(false)


function add() {
    if(onAdd.value){
        return
    }
    if(addTaskTypes.value.length < 1){
        message.error("请选择类目")
        return
    }

    if(addTaskAddress.value.length < 1){
        message.error("请选择地区")
        return
    }

    if(taskInfo.value.keywords.length < 2){
        message.error("请填写关键字(至少两个字)")
        return
    }

    const typeNodes = []

    // 转换类目与类目名称
    // 查找一级
    // 从根节点开始查找
    let currentNode = findTypeNode(allCat.value, addTaskTypes.value[0]);
    if (!currentNode) {
        message.error("类目错误")
        return;
    }
    typeNodes.push(currentNode)
    // 依次查找每一级的子节点
    for (let i = 1; i < addTaskTypes.value.length; i++) {
        const currentId = addTaskTypes.value[i];
        currentNode = findTypeNode(currentNode.children, currentId);
        if (!currentNode) {
            message.error("类目错误")
            return;
        }
        typeNodes.push(currentNode)
    }
    // type只需要最后一级
    if(taskInfo.value.needBigCat){
        const types = typeNodes.map(t=>t.code).join("|")
        taskInfo.value.types = types
    }else{
        const types= typeNodes[typeNodes.length - 1].code
        taskInfo.value.types = types        
    }
    const typesName= typeNodes.map(t=>t.cat).join("|")
    
    taskInfo.value.typesName = typesName
    
    const addressNodes = []

    // 转换类目与类目名称
    // 查找一级
    // 从根节点开始查找
    let currentAdNode = findAddressNode(allAddress.value, addTaskAddress.value[0]);
    if (!currentAdNode) {
        message.error("地区错误")
        return;
    }
    addressNodes.push(currentAdNode)
    // 依次查找每一级的子节点
    for (let i = 1; i < addTaskAddress.value.length; i++) {
        const currentId = addTaskAddress.value[i];
        currentAdNode = findAddressNode(currentAdNode.children, currentId);
        if (!currentAdNode) {
            message.error("地区错误")
            return;
        }
        addressNodes.push(currentAdNode)
    }

    taskInfo.value.provinceName = addressNodes[0].name
    taskInfo.value.province = addressNodes[0].adcode

    

    if(addTaskAddress.value.length > 2 ){
        taskInfo.value.cityName = addressNodes[1].name
        taskInfo.value.city = addressNodes[1].adcode
    }else{
        taskInfo.value.cityName = addressNodes[0].name
        taskInfo.value.city = addressNodes[0].adcode
    }

    if(addTaskAddress.value.length > 2 ){
        taskInfo.value.districtName = addressNodes[2].name
        taskInfo.value.district = addressNodes[2].adcode
    }else{
        taskInfo.value.districtName = addressNodes[1].name
        taskInfo.value.district = addressNodes[1].adcode
    }

    onAdd.value = true

    axios?.post("task/submit",taskInfo.value).then(data=>{
        if(data.data.code == 200){
            message.success("任务已添加")
            showAdd.value= false
            search()
        }else{
            message.error(data.data.msg)
        }
    }).catch(e=>{
        message.error("添加任务失败")
    }).finally(()=>{
        onAdd.value = false
    })
}

function findTypeNode(list:CascaderProps['options'],code:string){
    if (!list || !code) {
        return null;
    }

    for (const node of list) {
        if (code === node.code) {
            return node;
        }
    }

    return null;
}

function findAddressNode(list:CascaderProps['options'],code:string){
    if (!list || !code) {
        return null;
    }

    for (const node of list) {
        if (code === node.adcode) {
            return node;
        }
    }

    return null;
}


function pageChange(pagination: any) {
    form.value.pageNum = pagination.current
    form.value.pageSize = pagination.pageSize
    search()
}


function downloadFile(record: any) {
    const fileName = record.cityName + ".xlsx"

    // 创建一个下载链接
    const a = document.createElement('a')
    // 定义 href 属性的 getter 和 setter
    a.href = record.file
    a.target = '_blank'
    a.download = fileName; // 设置下载的文件名
    // document.body.appendChild(a) // 将链接添加到页面
    // // 触发下载
    a.click()
}

function retry(record: any){
    axios?.get("/task/retry?id="+record.id).then(response => {
        const data = response.data
        if (data.code == 200) {
            message.success("已重试")
            search()
        } else {
            message.error(response.data.msg)
        }
    }).catch(() => {
        message.error('重试失败')
    })
}


function goMap(record: any) {
    window.open("https://ditu.amap.com/search?query="+record.keywords+"&city="+record.city)
}


</script>

<template>
    <Form ref="formRef" @submit="search" :model="form" name="basic">
        <Row :gutter="24">
            <Col :span="4">
            <FormItem label="关键字" name="keywords">
                <Input v-model:value="form.keywords"></Input>
            </FormItem>
            </Col>
            <Col :span="4">
            <FormItem label="状态" name="status">
                <Select v-model:value="form.status">
                    <SelectOption v-for="(key, item) in TaskStatus" :value="item">{{ key }}</SelectOption>
                </Select>
            </FormItem>
            </Col>
            <Col :span="6">
            <FormItem label="所属类目" name="types">
                <Cascader v-model:value="form.searchTypes"
                :show-search="{ catFilter }"    
                :field-names="{ label: 'cat', value: 'code', children: 'children' }" :options="allCat"
                    placeholder="请选择类目"></Cascader>
            </FormItem>
            </Col>

            <Col :span="6">
            <FormItem label="目标地区" name="city">
                <Cascader v-model:value="form.searchAddress"
                    :show-search="{ addressFilter }"
                    :field-names="{ label: 'name', value: 'adcode', children: 'children' }" :options="allAddress"
                    placeholder="请选择目标地区"></Cascader>
            </FormItem>
            </Col>

            <Col :span="2">
            <FormItem>
                <Button type="primary" html-type="submit" :loading="loading">
                    查询
                </Button>
            </FormItem>
            </Col>
        </Row>
    </Form>

    <Table :columns="header" :data-source="list"
        :pagination="{ current: form.pageNum, pageSize: form.pageSize, total: total, }" @change="pageChange">
        <template #title>
            <Button type="primary" @click="showAdd = true">添加抓取任务</Button>
        </template>
        <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'status'">
                <Tag color="success" v-if="record.status == 'finished'">
                    <template #icon>
                        <CheckCircleOutlined />
                    </template>
                    {{ TaskStatus.finished }}
                </Tag>
                <Tag color="error" v-else-if="record.status == 'failed'">
                    <template #icon>
                        <CloseCircleOutlined />
                    </template>
                    {{ TaskStatus.failed }}
                </Tag>
                <Tag color="processing" v-else>
                    <template #icon>
                        <SyncOutlined :spin="true" />
                    </template>
                    {{ TaskStatus.running }}
                </Tag>
            </template>

            <template v-if="column.key === 'action'">
                <Space>
                    <Button type="primary" v-show="record.status == 'finished'" @click="downloadFile(record)">
                        下载文件
                    </Button>
                    <Button type="primary" v-show="record.status == 'failed'" @click="retry(record)">
                        重试任务
                    </Button>
                    <Button type="primary" size="small"  @click="goMap(record)">
                        去地图查看
                    </Button>
                </Space>
            </template>
        </template>
    </Table>

    <Modal v-model:open="showAdd" ok-text="添加抓取任务" @ok="add" cancel-text="取消" @cancel="showAdd = false" title="添加任务">
        <Form :label-col="{ span: 4 }">
            <FormItem label="关键字" required>
                <Input v-model:value="taskInfo.keywords" placeholder="比如：餐饮、酒店、景点、小区、充电站等等"></Input>
                <Button type="link" size="samll" v-for="s in suggest" @click="taskInfo.keywords = s" >{{s}}</Button>
            </FormItem>

            <FormItem label="类目" required>
                <Cascader v-model:value="addTaskTypes"
                :show-search="{ catFilter }"
                :field-names="{ label: 'cat', value: 'code', children: 'children' }" :options="allCat"
                    placeholder="请选择类目"></Cascader>
            </FormItem>

            <FormItem label="需要大类" required>
                <Switch v-model:checked="taskInfo.needBigCat"></Switch>
            </FormItem>

            <FormItem label="目标城市" required>
                <Cascader v-model:value="addTaskAddress"
                    :show-search="{ addressFilter }"
                    :field-names="{ label: 'name', value: 'adcode', children: 'children' }" :options="allAddress"
                    placeholder="请选择目标地区"></Cascader>
            </FormItem>

        </Form>
    </Modal>



</template>


<style scoped></style>
