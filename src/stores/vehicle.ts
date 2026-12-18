import { defineStore } from 'pinia'
import { VEHICLES } from '../data/vehicles'
import { bus, topics, SIM_VIN, type CmdAckPayload } from '../services/mqtt'
import type { CommandReceipt, CommandType } from '../types'

let seq = 0

export const useVehicleStore = defineStore('vehicle', {
  state: () => ({
    modelId: 'dolphin',
    trimIndex: 2,
    colorIndex: 3,
    locked: true,
    climateOn: false,
    cabinTemp: 24,
    fan: 3,
    seatHeat: false,
    windowsOpen: false,
    lightsOn: false,
    trunkOpen: false,
    speedKmh: 0,
    gear: 'P',
    soc: 82,
    fuelPct: 64,
    /** 电动座椅：前后/高低/靠背，-1..1，联动第一人称相机 */
    seat: { foreAft: 0, height: 0, recline: 0 },
    /** 本次驾驶轨迹（世界坐标，米）与里程 */
    tripPoints: [] as { x: number; z: number }[],
    tripDistanceM: 0,
    receipts: [] as CommandReceipt[],
    busMode: bus.mode,
  }),
  getters: {
    model: (s) => VEHICLES.find((v) => v.id === s.modelId) ?? VEHICLES[1],
    trim(): (typeof VEHICLES)[number]['trims'][number] {
      return this.model.trims[this.trimIndex]
    },
    color(): { name: string; hex: string } {
      return this.model.colors[this.colorIndex]
    },
    rangeLeft(): number {
      if (this.model.energy === 'ICE') return Math.round((this.fuelPct / 100) * 620)
      return Math.round(((this.model.rangeKm ?? 400) * this.soc) / 100)
    },
  },
  actions: {
    selectModel(id: string) {
      this.modelId = id
      this.trimIndex = Math.min(this.trimIndex, this.model.trims.length - 1)
      this.colorIndex = 0
      this.publishTelemetry()
    },
    /** 行驶里程结算：轨迹点（间隔由调用方控制）+ 电量/油量消耗（模拟） */
    recordDrive(x: number, z: number, deltaM: number) {
      this.tripDistanceM += deltaM
      const last = this.tripPoints[this.tripPoints.length - 1]
      if (!last || Math.hypot(x - last.x, z - last.z) >= 2) {
        this.tripPoints.push({ x, z })
        if (this.tripPoints.length > 2000) this.tripPoints.shift()
      }
      const km = deltaM / 1000
      if (this.model.energy !== 'ICE') {
        // 按标称续航折算 SOC 消耗，PHEV 电量见底后转油耗
        this.soc = Math.max(0, this.soc - (km / (this.model.rangeKm ?? 400)) * 100)
      }
      if (this.model.energy === 'ICE' || (this.model.energy === 'PHEV' && this.soc <= 0)) {
        const l100 = this.model.fuelL100km ?? 7
        this.fuelPct = Math.max(0, this.fuelPct - ((km * l100) / 100 / 55) * 100) // 55L 油箱模拟
      }
    },
    clearTrip() {
      this.tripPoints = []
      this.tripDistanceM = 0
    },
    publishTelemetry() {
      bus.publish(topics.telemetry(SIM_VIN), {
        vin: SIM_VIN, ts: Date.now(), speedKmh: this.speedKmh, gear: this.gear,
        soc: this.model.energy === 'ICE' ? undefined : this.soc,
        fuelPct: this.model.energy === 'BEV' ? undefined : this.fuelPct,
        locked: this.locked, climateOn: this.climateOn, cabinTemp: this.cabinTemp,
      })
    },
    /** 远程指令：经 cmd 主题下发，模拟 T-Box 延迟回 ack，生成回执 */
    sendCommand(type: CommandType, label: string, params?: Record<string, unknown>) {
      const cmdId = `cmd-${++seq}-${Date.now().toString(36)}`
      const receipt: CommandReceipt = {
        cmdId, type, label, status: 'pending',
        at: new Date().toLocaleTimeString('zh-CN', { hour12: false }),
        detail: `已下发 ${topics.cmd(SIM_VIN)}`,
      }
      this.receipts.unshift(receipt)
      bus.publish(topics.cmd(SIM_VIN), { cmdId, type, params, ts: Date.now() })

      // 模拟车端执行（真实链路中由 T-Box 经 MQTT 回 ack）
      setTimeout(() => {
        this.applyCommand(type, params)
        const ack: CmdAckPayload = { cmdId, ok: true, detail: '车端执行成功（本地模拟）', ts: Date.now() }
        bus.publish(topics.cmdAck(SIM_VIN), ack)
        receipt.status = 'ack'
        receipt.detail = ack.detail
        this.publishTelemetry()
      }, 450 + Math.random() * 500)
    },
    applyCommand(type: CommandType, params?: Record<string, unknown>) {
      switch (type) {
        case 'lock': this.locked = true; break
        case 'unlock': this.locked = false; break
        case 'climate_on': this.climateOn = true; break
        case 'climate_off': this.climateOn = false; break
        case 'set_temp':
          this.climateOn = true
          if (typeof params?.temp === 'number') this.cabinTemp = params.temp
          break
        case 'trunk': this.trunkOpen = !this.trunkOpen; break
        case 'windows': this.windowsOpen = !this.windowsOpen; break
        case 'lights': this.lightsOn = !this.lightsOn; break
        case 'horn': case 'find_car': break
      }
    },
  },
})
