import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js'
import { MODEL_CONFIG } from '../config/hotspots.js'

const MAX_RETRIES = 3
const RETRY_DELAY = 1000

export class ModelLoader {
  constructor() {
    this.loader = null
    this._initLoader()
  }

  _initLoader() {
    const dracoPath = (import.meta.env.VITE_DRACO_DECODER_PATH || '/draco/')
    const dracoLoader = new DRACOLoader()
    dracoLoader.setDecoderPath(dracoPath)
    dracoLoader.setDecoderConfig({ type: 'js' })

    this.loader = new GLTFLoader()
    this.loader.setDRACOLoader(dracoLoader)
  }

  async load(onProgress) {
    const cdnPrefix = import.meta.env.VITE_MODEL_CDN_PREFIX || '/models/'
    const url = cdnPrefix + MODEL_CONFIG.url

    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
      try {
        const result = await this._loadWithRetry(url, attempt, onProgress)
        return result
      } catch (error) {
        if (attempt >= MAX_RETRIES) {
          throw new Error(`模型加载失败，已重试${MAX_RETRIES}次：${error.message}`)
        }
        console.warn(`第${attempt}次加载失败，${RETRY_DELAY}ms后重试...`)
        await this._sleep(RETRY_DELAY)
      }
    }
  }

  _loadWithRetry(url, attempt, onProgress) {
    return new Promise((resolve, reject) => {
      this.loader.load(
        url,
        (gltf) => {
          const meshes = this._mapMeshes(gltf.scene)
          resolve({
            scene: gltf.scene,
            animations: gltf.animations,
            meshes
          })
        },
        (event) => {
          if (event.lengthComputable) {
            const percent = (event.loaded / event.total) * 100
            const adjustedPercent = (percent / MAX_RETRIES) + ((attempt - 1) * (100 / MAX_RETRIES) * 0.2)
            if (onProgress) {
              onProgress(Math.min(adjustedPercent, 99), attempt, MAX_RETRIES)
            }
          }
        },
        (error) => {
          reject(error)
        }
      )
    })
  }

  _mapMeshes(root) {
    const meshMap = {
      boxBody: [],
      waistband: [],
      ribbon: [],
      card: [],
      roses: [],
      leaves: [],
      other: []
    }

    root.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true
        child.receiveShadow = true

        const name = child.name.toLowerCase()
        let mapped = false

        for (const [key, patterns] of Object.entries(MODEL_CONFIG.meshMapping)) {
          if (patterns.some((p) => name.includes(p.toLowerCase()))) {
            meshMap[key].push(child)
            mapped = true
            break
          }
        }

        if (!mapped) {
          meshMap.other.push(child)
        }
      }
    })

    return meshMap
  }

  _sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms))
  }
}
