import { autoUpdater, CancellationToken } from 'electron-updater'
import { app, BrowserWindow } from 'electron'
import axios from 'axios'
import fs from 'fs'
import path from 'path'

export class UpdaterService {
  private mainWindow: BrowserWindow | null = null
  private updateInfo: any = null
  private updateDownloaded = false
  private cancellationToken: CancellationToken | null = null
  private manualInstallerPath: string | null = null
  private manualRelease: {
    version: string
    name?: string
    notes?: string
    installerUrl?: string
    installerName?: string
  } | null = null

  constructor() {
    autoUpdater.autoDownload = false
    autoUpdater.autoRunAppAfterInstall = true

    this.setupEventListeners()
  }

  setMainWindow(window: BrowserWindow) {
    this.mainWindow = window
  }

  private setupEventListeners() {
    autoUpdater.on('checking-for-update', () => {
      this.sendToWindow('update-checking')
    })

    autoUpdater.on('update-available', (info) => {
      this.updateInfo = info
      this.updateDownloaded = false
      this.sendToWindow('update-available', info)
    })

    autoUpdater.on('update-not-available', () => {
      this.sendToWindow('update-not-available')
    })

    autoUpdater.on('error', (err) => {
      this.sendToWindow('update-error', err.message)
    })

    autoUpdater.on('download-progress', (progressObj) => {
      this.sendToWindow('update-download-progress', progressObj)
    })

    autoUpdater.on('update-downloaded', () => {
      this.updateDownloaded = true
      this.sendToWindow('update-downloaded')
    })
  }

  private sendToWindow(channel: string, data?: any) {
    if (this.mainWindow && !this.mainWindow.isDestroyed()) {
      this.mainWindow.webContents.send(channel, data)
    }
  }

  async checkForUpdates() {
    // Skip update check in development mode
    // if (is.dev) {
    //   console.log('Skipping update check in development mode')
    //   return null
    // }

    try {
      const currentVersion = app.getVersion()
      const latestRelease = await this.fetchLatestReleaseWithAssets()
      this.manualRelease = latestRelease

      if (latestRelease?.version) {
        if (this.compareVersions(latestRelease.version, currentVersion) > 0) {
          this.updateInfo = {
            version: latestRelease.version,
            releaseName: latestRelease.name || latestRelease.version,
            releaseNotes: latestRelease.notes || null
          }
          this.updateDownloaded = false
          this.sendToWindow('update-available', this.updateInfo)
        } else {
          this.sendToWindow('update-not-available')
        }
      }
      return null
    } catch (error) {
      console.error('Error checking GitHub release:', error)
      return null
    }
  }

  async downloadUpdate() {
    try {
      if (this.manualRelease?.installerUrl) {
        const downloadsDir = path.join(app.getPath('userData'), 'updates')
        await fs.promises.mkdir(downloadsDir, { recursive: true })
        const fileName =
          this.manualRelease.installerName || `degov-${this.manualRelease.version}-setup.exe`
        const destination = path.join(downloadsDir, fileName)

        await this.downloadFileWithProgress(this.manualRelease.installerUrl, destination)
        this.manualInstallerPath = destination
        this.updateDownloaded = true
        this.sendToWindow('update-downloaded')
        return
      }

      this.cancellationToken = new CancellationToken()
      await autoUpdater.downloadUpdate(this.cancellationToken)
    } catch (error) {
      console.error('Error downloading update:', error)
      const didFallback = await this.tryManualDownload()
      if (!didFallback) {
        throw error
      }
    }
  }

  cancelUpdate() {
    if (this.cancellationToken) {
      this.cancellationToken.cancel()
      this.cancellationToken = null
    }
  }

  quitAndInstall() {
    if (this.manualInstallerPath) {
      const installerPath = this.manualInstallerPath
      this.manualInstallerPath = null
      try {
        const args = ['/S']
        const { spawn } = require('child_process')
        const child = spawn(installerPath, args, { detached: true, stdio: 'ignore' })
        child.unref()
        app.quit()
      } catch (error) {
        console.error('Failed to run manual installer:', error)
      }
      return
    }

    autoUpdater.quitAndInstall()
  }

  async getChangelog(): Promise<string | null> {
    try {
      if (!this.updateInfo || !this.updateInfo.version) {
        return null
      }

      const owner = 'nikoriki'
      const repo = 'degov'
      const version = this.updateInfo.version

      // Try to fetch changes.md from the GitHub release
      const url = `https://raw.githubusercontent.com/${owner}/${repo}/v${version}/changes.md`

      try {
        const response = await axios.get(url)
        return response.data
      } catch {
        // If not found in release tag, try main branch
        const mainUrl = `https://raw.githubusercontent.com/${owner}/${repo}/main/changes.md`
        const response = await axios.get(mainUrl)
        return response.data
      }
    } catch (error) {
      console.error('Error fetching changelog:', error)
      return null
    }
  }

  getUpdateInfo() {
    return this.updateInfo
  }

  isUpdateDownloaded() {
    return this.updateDownloaded
  }

  private async tryManualDownload(): Promise<boolean> {
    try {
      const latestRelease = await this.fetchLatestReleaseWithAssets()
      if (!latestRelease?.version || !latestRelease.installerUrl) {
        this.sendToWindow('update-error', 'No installer asset found in latest release.')
        return false
      }

      this.updateInfo = {
        version: latestRelease.version,
        releaseName: latestRelease.name || latestRelease.version,
        releaseNotes: latestRelease.notes || null
      }
      this.updateDownloaded = false

      const downloadsDir = path.join(app.getPath('userData'), 'updates')
      await fs.promises.mkdir(downloadsDir, { recursive: true })
      const fileName = latestRelease.installerName || `degov-${latestRelease.version}-setup.exe`
      const destination = path.join(downloadsDir, fileName)

      await this.downloadFileWithProgress(latestRelease.installerUrl, destination)
      this.manualInstallerPath = destination
      this.updateDownloaded = true
      this.sendToWindow('update-downloaded')
      return true
    } catch (error) {
      console.error('Manual download failed:', error)
      this.sendToWindow('update-error', 'Failed to download update.')
      return false
    }
  }

  private async downloadFileWithProgress(url: string, destination: string): Promise<void> {
    const response = await axios.get(url, { responseType: 'stream' })
    const total = Number(response.headers['content-length'] || 0)
    let transferred = 0
    let lastTime = Date.now()
    let lastTransferred = 0

    await new Promise<void>((resolve, reject) => {
      const writer = fs.createWriteStream(destination)

      response.data.on('data', (chunk: Buffer) => {
        transferred += chunk.length
        const now = Date.now()
        const elapsed = now - lastTime
        if (elapsed >= 250) {
          const bytesPerSecond = Math.max(0, transferred - lastTransferred) / (elapsed / 1000)
          lastTransferred = transferred
          lastTime = now
          const percent = total > 0 ? (transferred / total) * 100 : 0
          this.sendToWindow('update-download-progress', {
            percent,
            transferred,
            total,
            bytesPerSecond
          })
        }
      })

      response.data.on('error', (error: Error) => {
        writer.close()
        reject(error)
      })

      writer.on('error', (error) => reject(error))
      writer.on('finish', () => resolve())

      response.data.pipe(writer)
    })
  }

  private async fetchLatestReleaseWithAssets(): Promise<{
    version: string
    name?: string
    notes?: string
    installerUrl?: string
    installerName?: string
  } | null> {
    try {
      const response = await axios.get(
        'https://api.github.com/repos/nikoriki/degov/releases/latest',
        {
          headers: {
            Accept: 'application/vnd.github+json',
            'User-Agent': 'degov-updater'
          }
        }
      )

      const tag = this.normalizeVersion(response.data?.tag_name)
      const name = this.normalizeVersion(response.data?.name)
      const version = tag || name

      if (!version) return null

      const assets: Array<{ name?: string; browser_download_url?: string }> =
        response.data?.assets || []
      const installer = assets.find((asset) => /\.exe$/i.test(asset.name || ''))

      return {
        version,
        name: response.data?.name || response.data?.tag_name,
        notes: response.data?.body || null,
        installerUrl: installer?.browser_download_url,
        installerName: installer?.name
      }
    } catch (error) {
      console.error('Error fetching latest release:', error)
      return null
    }
  }

  private normalizeVersion(value?: string | null): string | null {
    if (!value) return null
    const match = value.match(/\d+\.\d+\.\d+/)
    return match ? match[0] : null
  }

  private compareVersions(a: string, b: string): number {
    const aParts = a.split('.').map((part) => Number(part))
    const bParts = b.split('.').map((part) => Number(part))
    const length = Math.max(aParts.length, bParts.length)

    for (let i = 0; i < length; i += 1) {
      const aValue = aParts[i] ?? 0
      const bValue = bParts[i] ?? 0
      if (aValue > bValue) return 1
      if (aValue < bValue) return -1
    }

    return 0
  }
}
