export const THEMES = {
  classicRed: {
    id: 'classicRed',
    name: '经典红',
    primaryColor: 0xc41e3a,
    accentColor: 0xffd700,
    bgGradient: ['#1a0a0a', '#3d1515'],
    textures: {
      waistband: '/textures/classic-red/waistband.png',
      ribbon: '/textures/classic-red/ribbon.png',
      card: '/textures/classic-red/card.png'
    },
    materials: {
      box: { color: 0xffffff, roughness: 0.35, metalness: 0.1 },
      waistband: { color: 0xc41e3a, roughness: 0.5, metalness: 0.0 },
      ribbon: { color: 0xc41e3a, roughness: 0.4, metalness: 0.2 },
      card: { color: 0xfdf5e6, roughness: 0.6, metalness: 0.0 },
      roses: { color: 0xc41e3a, roughness: 0.3, metalness: 0.0 },
      leaves: { color: 0x2d5a27, roughness: 0.8, metalness: 0.0 }
    }
  },
  pinkGold: {
    id: 'pinkGold',
    name: '粉金',
    primaryColor: 0xf8b4c8,
    accentColor: 0xffd700,
    bgGradient: ['#1a1215', '#3d2830'],
    textures: {
      waistband: '/textures/pink-gold/waistband.png',
      ribbon: '/textures/pink-gold/ribbon.png',
      card: '/textures/pink-gold/card.png'
    },
    materials: {
      box: { color: 0xffffff, roughness: 0.3, metalness: 0.1 },
      waistband: { color: 0xf8b4c8, roughness: 0.5, metalness: 0.0 },
      ribbon: { color: 0xffd700, roughness: 0.3, metalness: 0.8 },
      card: { color: 0xfff0f5, roughness: 0.6, metalness: 0.0 },
      roses: { color: 0xff69b4, roughness: 0.3, metalness: 0.0 },
      leaves: { color: 0x2d5a27, roughness: 0.8, metalness: 0.0 }
    }
  },
  midnightBlue: {
    id: 'midnightBlue',
    name: '午夜蓝',
    primaryColor: 0x191970,
    accentColor: 0xc0c0c0,
    bgGradient: ['#0a0a1a', '#15153d'],
    textures: {
      waistband: '/textures/midnight-blue/waistband.png',
      ribbon: '/textures/midnight-blue/ribbon.png',
      card: '/textures/midnight-blue/card.png'
    },
    materials: {
      box: { color: 0xf5f5f5, roughness: 0.35, metalness: 0.1 },
      waistband: { color: 0x191970, roughness: 0.5, metalness: 0.1 },
      ribbon: { color: 0xc0c0c0, roughness: 0.2, metalness: 0.9 },
      card: { color: 0xe8e8ff, roughness: 0.6, metalness: 0.0 },
      roses: { color: 0x4169e1, roughness: 0.3, metalness: 0.0 },
      leaves: { color: 0x1a3d1a, roughness: 0.8, metalness: 0.0 }
    }
  }
}

export const DEFAULT_THEME = 'classicRed'
