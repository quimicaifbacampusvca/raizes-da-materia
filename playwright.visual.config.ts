import {defineConfig} from '@playwright/test'
import config from './playwright.config'
export default defineConfig({...config,testMatch:/visual\.spec\.ts/,timeout:180_000,retries:0,workers:2,reporter:[['list'],['html',{open:'never',outputFolder:'visual-report'}]],outputDir:'visual-results',use:{...config.use,reducedMotion:'reduce',screenshot:'only-on-failure',trace:'retain-on-failure'}})
