import {defineConfig} from '@playwright/test'
import base from './playwright.config'
export default defineConfig({...base,testMatch:/libras-media\.audit\.ts/,timeout:240_000,retries:0,workers:1,webServer:{command:'npm run preview -- --port 4173 --strictPort',url:'http://127.0.0.1:4173/raizes-da-materia/',timeout:60_000,reuseExistingServer:false}})
