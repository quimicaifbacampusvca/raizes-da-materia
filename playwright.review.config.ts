import {defineConfig} from '@playwright/test'
import base from './playwright.config'

export default defineConfig({
  ...base,testMatch:/(?:screen-review|header)\.audit\.ts/,timeout:90000,retries:0,workers:2,
  reporter:[['list']],outputDir:'review-results',use:{...base.use,reducedMotion:'reduce'},
})
