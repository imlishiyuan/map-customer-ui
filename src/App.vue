<script setup lang="ts">
import { RouterView} from 'vue-router'
import { ConfigProvider, theme, App } from 'ant-design-vue'
import zhCN from 'ant-design-vue/es/locale/zh_CN';
import dayjs from 'dayjs';
import 'dayjs/locale/zh-cn';
dayjs.locale('zh-cn');

// let isDarkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;
import type {AxiosStatic} from 'axios' 




</script>

<template>
  <ConfigProvider :locale="zhCN" :theme="{
    algorithm: theme.defaultAlgorithm
  }">
    <App>
      <RouterView />
    </App>
  </ConfigProvider>
</template>

<style scoped></style>
