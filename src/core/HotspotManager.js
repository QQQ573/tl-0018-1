import * as THREE from 'three'
import { HOTSPOTS } from '../config/hotspots.js'

export class HotspotManager {
  constructor(sceneManager, container) {
    this.sceneManager = sceneManager
    this.camera = sceneManager.camera
    this.container = container
    this.hotspots = []
    this.hotspotElements = new Map()
    this.callbacks = {}
    this.raycaster = new THREE.Raycaster()
    this.mouse = new THREE.Vector2()
    this._pulseTime = 0
    this._init()
  }

  _init() {
    for (const config of HOTSPOTS) {
      const position = new THREE.Vector3(config.position.x, config.position.y, config.position.z)
      this.hotspots.push({
        ...config,
        vector3: position
      })

      const el = this._createHotspotElement(config)
      this.hotspotElements.set(config.id, el)
      this.container.appendChild(el)

      el.addEventListener('click', (e) => {
        e.stopPropagation()
        this._onHotspotClick(config)
      })
    }

    const canvas = this.sceneManager.getCanvas()
    canvas.addEventListener('pointermove', this._onPointerMove.bind(this))
  }

  _createHotspotElement(config) {
    const el = document.createElement('div')
    el.className = 'hotspot'
    el.dataset.hotspotId = config.id
    el.setAttribute('role', 'button')
    el.setAttribute('tabindex', '0')
    el.setAttribute('aria-label', config.name)

    const icon = document.createElement('span')
    icon.className = 'hotspot-icon'
    icon.textContent = config.icon

    const pulse = document.createElement('span')
    pulse.className = 'hotspot-pulse'

    const label = document.createElement('span')
    label.className = 'hotspot-label'
    label.textContent = config.name

    el.appendChild(pulse)
    el.appendChild(icon)
    el.appendChild(label)

    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        this._onHotspotClick(config)
      }
    })

    return el
  }

  _onPointerMove(event) {
    const rect = this.sceneManager.getCanvas().getBoundingClientRect()
    this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
    this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
  }

  _onHotspotClick(config) {
    if (config.theme && this.callbacks.onThemeChange) {
      this.callbacks.onThemeChange(config.theme)
    }
    if (config.type === 'info' && this.callbacks.onInfo) {
      this.callbacks.onInfo(config)
    }
  }

  on(event, callback) {
    this.callbacks[event] = callback
  }

  setActiveTheme(themeId) {
    this.hotspots.forEach((hs) => {
      const el = this.hotspotElements.get(hs.id)
      if (!el) return
      if (hs.theme === themeId) {
        el.classList.add('active')
      } else {
        el.classList.remove('active')
      }
    })
  }

  update(time) {
    this._pulseTime = time

    for (const hs of this.hotspots) {
      const el = this.hotspotElements.get(hs.id)
      if (!el) continue

      const v = hs.vector3.clone().project(this.camera)

      const x = (v.x * 0.5 + 0.5) * this.container.clientWidth
      const y = (-v.y * 0.5 + 0.5) * this.container.clientHeight

      const inView = v.z > 0 && v.z < 1 && 
                     v.x >= -1 && v.x <= 1 && 
                     v.y >= -1 && v.y <= 1

      if (inView) {
        el.style.display = 'flex'
        el.style.transform = `translate(-50%, -50%) translate(${x}px, ${y}px)`
        el.style.opacity = Math.max(0.4, 1 - v.z * 0.6)
      } else {
        el.style.display = 'none'
      }
    }
  }

  dispose() {
    for (const [, el] of this.hotspotElements) {
      el.remove()
    }
    this.hotspotElements.clear()
  }
}
