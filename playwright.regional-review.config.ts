import {defineConfig} from '@playwright/test'
import base from './playwright.config'
export default defineConfig({...base,testMatch:/regional-visual\.spec\.ts/,timeout:180000,retries:0,workers:1,outputDir:'regional-results',reporter:[['list'],['html',{open:'never',outputFolder:'regional-report'}]],use:{...base.use,reducedMotion:'reduce'},projects:base.projects?.filter(p=>p.name==='chromium').map(p=>({...p,use:{...p.use,launchOptions:{args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']}}}))})
