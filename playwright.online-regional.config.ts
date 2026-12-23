import {defineConfig,devices} from '@playwright/test'
export default defineConfig({
 testDir:'./tests',testMatch:'online-regional.spec.ts',timeout:45000,expect:{timeout:12000},workers:1,retries:0,
 use:{...devices['Desktop Chrome'],baseURL:'http://127.0.0.1:4173/raizes-da-materia/',trace:'retain-on-failure',screenshot:'only-on-failure'},
 webServer:{command:'npm run dev -- --port 4173',url:'http://127.0.0.1:4173/raizes-da-materia/',timeout:60000,env:{VITE_SUPABASE_URL:'https://mock.supabase.co',VITE_SUPABASE_PUBLISHABLE_KEY:'sb_publishable_test_web_only'}},
})
