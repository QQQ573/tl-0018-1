import * as THREE from 'three'

export class MaterialManager {
  constructor() {
    this.meshes = null
    this.currentTheme = null
    this.textureLoader = new THREE.TextureLoader()
    this.textureCache = new Map()
  }

  setMeshes(meshMap) {
    this.meshes = meshMap
  }

  async applyTheme(theme) {
    this.currentTheme = theme

    const tasks = []

    for (const [category, materialConfig] of Object.entries(theme.materials)) {
      const meshList = this.meshes[category] || []
      if (meshList.length === 0) continue

      const texturePath = theme.textures[category]
      tasks.push(this._applyToCategory(meshList, materialConfig, texturePath, category))
    }

    await Promise.all(tasks)
  }

  async _applyToCategory(meshList, materialConfig, texturePath, category) {
    const baseMaterial = this._createBaseMaterial(materialConfig, category)

    if (texturePath) {
      try {
        const texture = await this._loadTexture(texturePath)
        baseMaterial.map = texture
        baseMaterial.color.setHex(0xffffff)
      } catch (e) {
        console.warn(`贴图加载失败: ${texturePath}，使用纯色`, e)
      }
    }

    for (const mesh of meshList) {
      if (Array.isArray(mesh.material)) {
        mesh.material = mesh.material.map((m, idx) => {
          const newMat = baseMaterial.clone()
          if (m.map) newMat.map = m.map
          if (m.name) newMat.name = m.name
          return newMat
        })
      } else {
        const oldMap = mesh.material.map
        mesh.material.dispose()
        mesh.material = baseMaterial.clone()
        if (oldMap && !texturePath) mesh.material.map = oldMap
        if (mesh.material.map) mesh.material.map.needsUpdate = true
      }
      mesh.material.needsUpdate = true
    }
  }

  _createBaseMaterial(config, category) {
    const material = new THREE.MeshStandardMaterial({
      color: config.color,
      roughness: config.roughness,
      metalness: config.metalness,
      side: THREE.DoubleSide
    })

    if (category === 'ribbon') {
      material.emissive = new THREE.Color(config.color)
      material.emissiveIntensity = 0.05
    }

    return material
  }

  async _loadTexture(path) {
    if (this.textureCache.has(path)) {
      return this.textureCache.get(path)
    }

    const promise = new Promise((resolve, reject) => {
      this.textureLoader.load(
        path,
        (texture) => {
          texture.colorSpace = THREE.SRGBColorSpace
          texture.wrapS = THREE.RepeatWrapping
          texture.wrapT = THREE.RepeatWrapping
          texture.anisotropy = 8
          resolve(texture)
        },
        undefined,
        reject
      )
    })

    this.textureCache.set(path, promise)
    return promise
  }

  dispose() {
    this.textureCache.forEach((promise) => {
      promise.then((tex) => tex.dispose()).catch(() => {})
    })
    this.textureCache.clear()
  }
}
