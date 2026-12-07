import {defineConfig} from '@playwright/test'
import base from './playwright.config'
export default defineConfig({...base,testMatch:/(?:history\.audit|play-modes\.audit|manual-layout\.audit|inventory\.audit|encounter-chamber\.spec|domain-atlas\.spec|accessibility\.spec|arena-mobile\.spec)\.ts/,timeout:90000,retries:0,workers:1,reporter:[['list'],['html',{open:'never',outputFolder:'inventory-report'}]],outputDir:'inventory-results',use:{...base.use,reducedMotion:'reduce'}})
