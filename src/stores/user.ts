import { ref } from 'vue'
import { defineStore } from 'pinia'

export default defineStore('user', () => {
  const user = ref<{
    admin?: false,
    ak?: string,
    del?: boolean,
    expired?: string,
    id?: string,
    name?: string,
    temp?: boolean,
    token:string,
  }>({
    token:'',
  })
  
  return {user}
},{
  persist:true
})
