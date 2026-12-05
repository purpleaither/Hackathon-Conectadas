import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir:'tests',
  testMatch:'**/*.spec.js',
  use:{
    baseURL:'http://localhost:3100',
    launchOptions:process.env.CHROMIUM_PATH ? {executablePath:process.env.CHROMIUM_PATH} : {}
  },
  webServer:{
    command:'npm run build && npm start',
    url:'http://localhost:3100',
    env:{PORT:'3100',CREDELA_DATA_DIR:'.data/test'},
    reuseExistingServer:!process.env.CI
  }
})
