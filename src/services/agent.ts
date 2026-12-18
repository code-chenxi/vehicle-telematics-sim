import type { CommandType } from '../types'

// 本地模拟 Agent：关键词意图解析（后期换云端模型 tool calling，接口不变）
export interface ParsedIntent {
  type: CommandType
  label: string
  params?: Record<string, unknown>
}

export function parseIntent(text: string): ParsedIntent | null {
  const t = text.trim()
  const temp = t.match(/(\d{2})\s*度/)
  if (/解锁|开锁/.test(t)) return { type: 'unlock', label: '远程解锁' }
  if (/锁车|上锁|锁上/.test(t)) return { type: 'lock', label: '远程锁车' }
  if (/关空调|空调关/.test(t)) return { type: 'climate_off', label: '关闭空调' }
  if (/空调|制冷|制热|暖风|冷风/.test(t))
    return { type: temp ? 'set_temp' : 'climate_on', label: temp ? `空调调到 ${temp[1]}°C` : '打开空调', params: temp ? { temp: Number(temp[1]) } : undefined }
  if (/鸣笛|喇叭|找车|寻车/.test(t)) return { type: 'horn', label: '鸣笛寻车' }
  if (/后备箱|尾门/.test(t)) return { type: 'trunk', label: '打开后备箱' }
  if (/车窗|窗户/.test(t)) return { type: 'windows', label: '车窗控制' }
  if (/车灯|大灯|灯光/.test(t)) return { type: 'lights', label: '车灯控制' }
  return null
}
