import { SceneManager } from './core/SceneManager.js'
import { ModelLoader } from './core/ModelLoader.js'
import { MaterialManager } from './core/MaterialManager.js'
import { CameraController } from './core/CameraController.js'
import { HotspotManager } from './core/HotspotManager.js'
import { THEMES, DEFAULT_THEME } from './config/themes.js'

class GiftboxViewer {
  constructor() {
    this.container = document.getElementById('viewer-container')
    this.loadingEl = document.getElementById('loading')
    this.progressBar = document.getElementById('progress-bar')
    this.progressText = document.getElementById('progress-text')
    this.retryText = document.getElementById('retry-text')
    this.errorEl = document.getElementById('error')
    this.themeSelector = document.getElementById('theme-selector')
    this.currentThemeId = DEFAULT_THEME

    this._init()
  }

  async _init() {
    try {
      this.sceneManager = new SceneManager(this.container)
      this.materialManager = new MaterialManager()
      this.cameraController = new CameraController(this.sceneManager)
      this.hotspotManager = new HotspotManager(this.sceneManager, this.container)

      this._setupThemeButtons()
      this._setupHotspotCallbacks()

      this._animate()

      await this._loadModel()
    } catch (error) {
      console.error('初始化失败:', error)
      this._showError(error.message)
    }
  }

  async _loadModel() {
    const loader = new ModelLoader()
    this._showLoading()

    try {
      const { scene: modelScene, meshes } = await loader.load((percent, attempt, max) => {
        this._updateProgress(percent, attempt, max)
      })

      this.sceneManager.addObject(modelScene)
      this.materialManager.setMeshes(meshes)

      window.__meshes = meshes
      window.__viewer = this

      await this._applyTheme(DEFAULT_THEME)
      this.hotspotManager.setActiveTheme(DEFAULT_THEME)

      setTimeout(() => this._hideLoading(), 300)
    } catch (error) {
      this._showError(error.message)
    }
  }

  _setupThemeButtons() {
    this.themeSelector.innerHTML = ''
    for (const [id, theme] of Object.entries(THEMES)) {
      const btn = document.createElement('button')
      btn.className = 'theme-btn'
      btn.dataset.themeId = id
      btn.innerHTML = `
        <span class="theme-dot" style="background:#${theme.primaryColor.toString(16).padStart(6, '0')}"></span>
        <span class="theme-name">${theme.name}</span>
      `
      btn.addEventListener('click', () => this._applyTheme(id))
      this.themeSelector.appendChild(btn)
    }
    this._updateThemeButtons()
  }

  _setupHotspotCallbacks() {
    this.hotspotManager.on('onThemeChange', (themeId) => {
      this._applyTheme(themeId)
    })
    this.hotspotManager.on('onInfo', (config) => {
      alert(`💌 ${config.name}\n\n贺卡内容：\n亲爱的，\n愿这份玫瑰礼盒带给你无限惊喜与温暖。\n—— 致最特别的你`)
    })
  }

  async _applyTheme(themeId) {
    if (!THEMES[themeId]) return
    this.currentThemeId = themeId

    this.sceneManager.updateBackgroundGradient(THEMES[themeId].bgGradient)
    await this.materialManager.applyTheme(THEMES[themeId])
    this.hotspotManager.setActiveTheme(themeId)
    this._updateThemeButtons()
  }

  _updateThemeButtons() {
    const buttons = this.themeSelector.querySelectorAll('.theme-btn')
    buttons.forEach((btn) => {
      if (btn.dataset.themeId === this.currentThemeId) {
        btn.classList.add('active')
      } else {
        btn.classList.remove('active')
      }
    })
  }

  _showLoading() {
    this.loadingEl.style.display = 'flex'
    this.errorEl.style.display = 'none'
  }

  _hideLoading() {
    this.loadingEl.style.display = 'none'
  }

  _updateProgress(percent, attempt, maxAttempts) {
    this.progressBar.style.width = `${percent.toFixed(1)}%`
    this.progressText.textContent = `加载中... ${percent.toFixed(0)}%`
    if (attempt > 1) {
      this.retryText.textContent = `第 ${attempt} 次重试 / 共 ${maxAttempts} 次`
      this.retryText.style.display = 'block'
    }
  }

  _showError(message) {
    this.loadingEl.style.display = 'none'
    this.errorEl.style.display = 'flex'
    this.errorEl.querySelector('.error-message').textContent = message
  }

  _animate() {
    const render = () => {
      requestAnimationFrame(render)
      const delta = this.sceneManager.getDelta()
      const time = performance.now() * 0.001

      if (this.cameraController) {
        this.cameraController.update(delta)
      }
      if (this.hotspotManager) {
        this.hotspotManager.update(time)
      }

      this.sceneManager.render()
    }
    render()
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new GiftboxViewer()
})
