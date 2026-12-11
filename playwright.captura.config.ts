import {defineConfig} from '@playwright/test'
import base from './playwright.config'
export default defineConfig({...base,testMatch:/captura-\d{3}\.audit\.ts/,timeout:90000,retries:0,workers:1,outputDir:'captura-results',reporter:[['list'],['html',{open:'never',outputFolder:'captura-report'}]],use:{...base.use,reducedMotion:'reduce',trace:'retain-on-failure'}})
