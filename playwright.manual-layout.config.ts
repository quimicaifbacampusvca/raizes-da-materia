import {defineConfig} from '@playwright/test'
import base from './playwright.config'
export default defineConfig({...base,testMatch:/manual-layout\.audit\.ts/,retries:0,workers:1,webServer:{...base.webServer,command:'npm run preview -- --port 4173 --strictPort',reuseExistingServer:false}})
