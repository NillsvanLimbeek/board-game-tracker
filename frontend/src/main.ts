import ui from '@nuxt/ui/vue-plugin'
import { VueQueryPlugin } from '@tanstack/vue-query'
import { createPinia } from 'pinia'
import { createApp } from 'vue'

import { createQueryClient } from './api/query-client'
import App from './App.vue'
import router from './router'
import './assets/main.css'

const app = createApp(App)

app.use(createPinia())
app.use(VueQueryPlugin, {
  queryClient: createQueryClient(),
})
app.use(router)
app.use(ui)

app.mount('#app')
