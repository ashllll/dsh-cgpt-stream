/**
 * Host half: declares the plugin's runtime switches so the host settings
 * service can validate and persist them; the client view reads them.
 */
import z from '@deepseek-ai/schemastery'

export const name = 'dsh-cgpt-stream'
export const inject = []

export const Config = z.object({
  cards: z.boolean().default(true).volatile().description('渲染 dsh-ui JSON 卡片'),
  openui: z.boolean().default(true).volatile().description('渲染 OpenUI Lang 卡片'),
  draft: z.boolean().default(true).volatile().description('卡片草稿确认回填'),
  windowing: z.boolean().default(true).volatile().description('长会话窗口化'),
  copy: z.boolean().default(true).volatile().description('消息与工具结果复制按钮'),
  tools: z.boolean().default(true).volatile().description('显示工具调用'),
  reasoning: z.boolean().default(true).volatile().description('显示思考过程'),
  usage: z.boolean().default(true).volatile().description('显示 token 用量'),
})

export function apply() {}
