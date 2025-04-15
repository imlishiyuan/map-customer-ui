import { createRouter, createWebHistory } from 'vue-router'
import LoginView from '@/views/LoginView.vue'
import PriceView from '@/views/PriceView.vue'
import MainView from '@/views/MianView.vue'


const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: LoginView
    },
    {
      path: '/price',
      name: 'price',
      component: PriceView
    },
    {
      path: '/',
      name: 'home',
      component: MainView,
      redirect:"/tasks",
      children:[
        {
          path:"tasks",
          name:"tasks",
          redirect:"/tasks/list",
          children:[
            {
              path:"list",
              name:"taskList",
              meta:{
                title:"任务管理"
              },
              component:()=> import("@/views/tasks/TaskList.vue")
            },
            {
              path:"detail",
              name:"taskDetail",
              meta:{
                title:"任务详情"
              },
              component:()=> import("@/views/tasks/TaskDetail.vue")
            },
          ]
        },

        {
          path:"settings",
          name:"settings",
          redirect:"/settings/edit",
          children:[
            {
              path:"edit",
              name:"editSettings",
              meta:{
                title:"设置"
              },
              component:()=> import("@/views/settings/EditSettings.vue")
            },
          ]
        },

      ]
    }
  ]
})

export default router
