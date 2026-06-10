import * as THREE from 'three'
import { CAMERA_CONFIG, ANIMATION_CONFIG } from '../config/hotspots.js'

export class CameraController {
  constructor(sceneManager) {
    this.sceneManager = sceneManager
    this.camera = sceneManager.camera
    this.domElement = sceneManager.getCanvas()

    this.target = new THREE.Vector3(
      CAMERA_CONFIG.initialTarget.x,
      CAMERA_CONFIG.initialTarget.y,
      CAMERA_CONFIG.initialTarget.z
    )

    this.initialSpherical = new THREE.Spherical().setFromVector3(
      new THREE.Vector3(
        CAMERA_CONFIG.initialPosition.x,
        CAMERA_CONFIG.initialPosition.y,
        CAMERA_CONFIG.initialPosition.z
      ).sub(this.target)
    )

    this.spherical = this.initialSpherical.clone()

    this.isDragging = false
    this.isUserInteracting = false
    this.autoRotate = true

    this.velocityX = 0
    this.velocityY = 0

    this.lastTapTime = 0

    this._bindEvents()
  }

  _bindEvents() {
    const canvas = this.domElement

    canvas.addEventListener('pointerdown', this._onPointerDown.bind(this))
    canvas.addEventListener('pointermove', this._onPointerMove.bind(this))
    canvas.addEventListener('pointerup', this._onPointerUp.bind(this))
    canvas.addEventListener('pointercancel', this._onPointerUp.bind(this))
    canvas.addEventListener('pointerleave', this._onPointerUp.bind(this))
    canvas.addEventListener('wheel', this._onWheel.bind(this), { passive: false })
    canvas.addEventListener('dblclick', this._onDoubleClick.bind(this))
    canvas.addEventListener('touchend', this._onTouchEnd.bind(this))

    canvas.style.touchAction = 'none'
  }

  _onPointerDown(event) {
    this.isDragging = true
    this.isUserInteracting = true
    this.autoRotate = false
    this.velocityX = 0
    this.velocityY = 0

    this._prevX = event.clientX
    this._prevY = event.clientY

    this.domElement.setPointerCapture(event.pointerId)
  }

  _onPointerMove(event) {
    if (!this.isDragging) return

    const deltaX = event.clientX - this._prevX
    const deltaY = event.clientY - this._prevY

    const rotSpeed = 0.005
    this.spherical.theta -= deltaX * rotSpeed
    this.spherical.phi -= deltaY * rotSpeed

    this.velocityX = -deltaX * rotSpeed
    this.velocityY = -deltaY * rotSpeed

    this._prevX = event.clientX
    this._prevY = event.clientY

    this._clampSpherical()
    this._updateCamera()
  }

  _onPointerUp(event) {
    this.isDragging = false
    try {
      this.domElement.releasePointerCapture(event.pointerId)
    } catch (e) {}
  }

  _onTouchEnd(event) {
    const now = Date.now()
    if (now - this.lastTapTime < ANIMATION_CONFIG.doubleTapDelay) {
      this.resetView()
    }
    this.lastTapTime = now
  }

  _onWheel(event) {
    event.preventDefault()

    const zoomSpeed = 0.001
    this.spherical.radius += event.deltaY * zoomSpeed * this.spherical.radius
    this._clampSpherical()
    this._updateCamera()

    this.isUserInteracting = true
    this.autoRotate = false
  }

  _onDoubleClick() {
    this.resetView()
  }

  resetView() {
    const startTheta = this.spherical.theta
    const startPhi = this.spherical.phi
    const startRadius = this.spherical.radius

    const endTheta = this.initialSpherical.theta
    const endPhi = this.initialSpherical.phi
    const endRadius = this.initialSpherical.radius

    const duration = 500
    const startTime = performance.now()

    this._isAnimating = true

    const animate = (now) => {
      const elapsed = now - startTime
      const t = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - t, 3)

      this.spherical.theta = startTheta + (endTheta - startTheta) * eased
      this.spherical.phi = startPhi + (endPhi - startPhi) * eased
      this.spherical.radius = startRadius + (endRadius - startRadius) * eased

      this._updateCamera()

      if (t < 1) {
        requestAnimationFrame(animate)
      } else {
        this._isAnimating = false
        this.autoRotate = true
        this.isUserInteracting = false
        this.velocityX = 0
        this.velocityY = 0
      }
    }

    requestAnimationFrame(animate)
  }

  _clampSpherical() {
    this.spherical.radius = Math.max(
      CAMERA_CONFIG.minDistance,
      Math.min(CAMERA_CONFIG.maxDistance, this.spherical.radius)
    )
    this.spherical.phi = Math.max(
      CAMERA_CONFIG.minPolarAngle,
      Math.min(CAMERA_CONFIG.maxPolarAngle, this.spherical.phi)
    )
  }

  _updateCamera() {
    const offset = new THREE.Vector3().setFromSpherical(this.spherical)
    this.camera.position.copy(this.target).add(offset)
    this.camera.lookAt(this.target)
  }

  update(delta) {
    if (this._isAnimating) return

    if (!this.isDragging && Math.abs(this.velocityX) > ANIMATION_CONFIG.minDragVelocity) {
      this.spherical.theta += this.velocityX
      this.spherical.phi += this.velocityY

      this.velocityX *= ANIMATION_CONFIG.dragDamping
      this.velocityY *= ANIMATION_CONFIG.dragDamping

      this._clampSpherical()
      this._updateCamera()
      return
    }

    if (!this.isDragging && !this.isUserInteracting && this.autoRotate) {
      this.spherical.theta += ANIMATION_CONFIG.autoRotateSpeed * delta
      this._clampSpherical()
      this._updateCamera()
      return
    }

    if (!this.isDragging && this.isUserInteracting && 
        Math.abs(this.velocityX) <= ANIMATION_CONFIG.minDragVelocity &&
        Math.abs(this.velocityY) <= ANIMATION_CONFIG.minDragVelocity) {
      setTimeout(() => {
        if (!this.isDragging) {
          this.isUserInteracting = false
          this.autoRotate = true
        }
      }, 2000)
    }
  }
}
