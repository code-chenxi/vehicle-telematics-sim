export type EnergyType = 'BEV' | 'PHEV' | 'ICE'
export type VehicleGroup = '海洋网' | '王朝网' | '吉利燃油' | '吉利新能源'

export interface Trim {
  name: string
  hud: boolean
  seatHeat: boolean
  seatMassage: boolean
  sunroof: boolean
}

export interface VehicleModel {
  id: string
  name: string
  brand: '比亚迪' | '吉利'
  group: VehicleGroup
  energy: EnergyType
  /** 模拟示意，非官方数据 */
  rangeKm?: number
  fuelL100km?: number
  colors: { name: string; hex: string }[]
  trims: Trim[]
  /** 是否已有可本地加载的 GLB（许可见 README） */
  hasLocalModel: boolean
  modelNote: string
}

export type CommandType =
  | 'lock' | 'unlock' | 'climate_on' | 'climate_off' | 'set_temp'
  | 'horn' | 'trunk' | 'lights' | 'windows' | 'find_car'

export interface CommandReceipt {
  cmdId: string
  type: CommandType
  label: string
  status: 'pending' | 'ack' | 'timeout'
  at: string
  detail: string
}
