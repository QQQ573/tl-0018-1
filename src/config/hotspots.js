export const HOTSPOTS = [
  {
    id: 'theme-classicRed',
    name: '经典红',
    theme: 'classicRed',
    position: { x: -1.2, y: 0.8, z: 0.5 },
    icon: '🌹'
  },
  {
    id: 'theme-pinkGold',
    name: '粉金',
    theme: 'pinkGold',
    position: { x: 0, y: 1.2, z: 0.8 },
    icon: '💗'
  },
  {
    id: 'theme-midnightBlue',
    name: '午夜蓝',
    theme: 'midnightBlue',
    position: { x: 1.2, y: 0.8, z: 0.5 },
    icon: '💙'
  },
  {
    id: 'info-card',
    name: '查看贺卡',
    type: 'info',
    position: { x: 0, y: 0.2, z: 1.0 },
    icon: '💌'
  }
]

export const MODEL_CONFIG = {
  url: 'giftbox.glb',
  draco: true,
  meshMapping: {
    boxBody: ['Box', 'BoxBody', 'Cube', 'GiftBox'],
    waistband: ['Waistband', 'Belt', 'Band', 'Wrapper'],
    ribbon: ['Ribbon', 'Bow', 'Tie'],
    card: ['Card', 'GreetingCard', 'Tag', 'Label'],
    roses: ['Rose', 'Roses', 'Flower', 'Flowers', 'Petal', 'Petals'],
    leaves: ['Leaf', 'Leaves', 'Stem', 'Stems']
  }
}

export const CAMERA_CONFIG = {
  initialPosition: { x: 0, y: 1.2, z: 3.5 },
  initialTarget: { x: 0, y: 0.5, z: 0 },
  minDistance: 2.0,
  maxDistance: 8.0,
  minPolarAngle: 0.2,
  maxPolarAngle: Math.PI / 2 - 0.05
}

export const ANIMATION_CONFIG = {
  autoRotateSpeed: 0.3,
  dragDamping: 0.92,
  minDragVelocity: 0.001,
  doubleTapDelay: 250
}
