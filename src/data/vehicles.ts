import type { VehicleModel, Trim } from '../types'

// 车型目录（15 款）。款型/续航/油耗/车漆色值均为模拟示意，未逐项核官方配置，
// 后续以懂车帝 / 百度有驾公开页核对后替换。hasLocalModel 表示已有许可允许的本地 GLB。
const trims = (hudTop = true): Trim[] => [
  { name: '标准版', hud: false, seatHeat: false, seatMassage: false, sunroof: false },
  { name: '进阶版', hud: false, seatHeat: true, seatMassage: false, sunroof: true },
  { name: '旗舰版', hud: hudTop, seatHeat: true, seatMassage: true, sunroof: true },
]
const c = (name: string, hex: string) => ({ name, hex })
const bydColors = [c('雪域白', '#e8eaec'), c('时光灰', '#8a8f94'), c('曜石黑', '#1c1e20'), c('海岛蓝', '#3a6ea5')]
const geelyColors = [c('冰晶白', '#eceff1'), c('星空灰', '#7d838a'), c('玄武黑', '#202226'), c('远山蓝', '#46648c')]
const local = '本地 GLB（Ddiaz Design · CC BY-NC-SA 4.0，非商用）'
const fallback = '暂无许可模型，程序化占位'

export const VEHICLES: VehicleModel[] = [
  { id: 'seagull', name: '海鸥', brand: '比亚迪', group: '海洋网', energy: 'BEV', rangeKm: 405, colors: bydColors, trims: trims(false), hasLocalModel: true, modelNote: local },
  { id: 'dolphin', name: '海豚', brand: '比亚迪', group: '海洋网', energy: 'BEV', rangeKm: 520, colors: bydColors, trims: trims(), hasLocalModel: true, modelNote: local },
  { id: 'seal', name: '海豹', brand: '比亚迪', group: '海洋网', energy: 'BEV', rangeKm: 650, colors: bydColors, trims: trims(), hasLocalModel: true, modelNote: local },
  { id: 'sealion06', name: '海狮06EV', brand: '比亚迪', group: '海洋网', energy: 'BEV', rangeKm: 605, colors: bydColors, trims: trims(), hasLocalModel: false, modelNote: fallback },
  { id: 'destroyer05', name: '驱逐舰05', brand: '比亚迪', group: '海洋网', energy: 'PHEV', rangeKm: 120, fuelL100km: 3.8, colors: bydColors, trims: trims(), hasLocalModel: true, modelNote: local },
  { id: 'songplus', name: '宋PLUS DM-i', brand: '比亚迪', group: '海洋网', energy: 'PHEV', rangeKm: 150, fuelL100km: 4.4, colors: bydColors, trims: trims(), hasLocalModel: true, modelNote: local },
  { id: 'qinplus', name: '秦PLUS DM-i', brand: '比亚迪', group: '王朝网', energy: 'PHEV', rangeKm: 120, fuelL100km: 3.8, colors: bydColors, trims: trims(), hasLocalModel: false, modelNote: fallback },
  { id: 'han', name: '汉EV', brand: '比亚迪', group: '王朝网', energy: 'BEV', rangeKm: 715, colors: bydColors, trims: trims(), hasLocalModel: true, modelNote: local },
  { id: 'yuanplus', name: '元PLUS', brand: '比亚迪', group: '王朝网', energy: 'BEV', rangeKm: 510, colors: bydColors, trims: trims(), hasLocalModel: true, modelNote: local },
  { id: 'tang', name: '唐DM-i', brand: '比亚迪', group: '王朝网', energy: 'PHEV', rangeKm: 200, fuelL100km: 5.5, colors: bydColors, trims: trims(), hasLocalModel: true, modelNote: local },
  { id: 'xingrui', name: '星瑞', brand: '吉利', group: '吉利燃油', energy: 'ICE', fuelL100km: 6.7, colors: geelyColors, trims: trims(), hasLocalModel: false, modelNote: fallback },
  { id: 'boyuel', name: '博越L', brand: '吉利', group: '吉利燃油', energy: 'ICE', fuelL100km: 7.4, colors: geelyColors, trims: trims(), hasLocalModel: false, modelNote: fallback },
  { id: 'emgrand', name: '帝豪', brand: '吉利', group: '吉利燃油', energy: 'ICE', fuelL100km: 6.2, colors: geelyColors, trims: trims(false), hasLocalModel: false, modelNote: fallback },
  { id: 'galaxy-e5', name: '银河E5', brand: '吉利', group: '吉利新能源', energy: 'BEV', rangeKm: 530, colors: geelyColors, trims: trims(), hasLocalModel: false, modelNote: fallback },
  { id: 'galaxy-l7', name: '银河L7', brand: '吉利', group: '吉利新能源', energy: 'PHEV', rangeKm: 115, fuelL100km: 4.9, colors: geelyColors, trims: trims(), hasLocalModel: false, modelNote: fallback },
]

export const GROUPS = ['海洋网', '王朝网', '吉利燃油', '吉利新能源'] as const
