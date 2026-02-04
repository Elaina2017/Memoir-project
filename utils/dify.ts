import type { DifyChatRequest, DifyWorkflowRequest, DifyWorkflowResponse } from '@/types/dify'

const CHAT_ENDPOINT = process.env.DIFY_CHAT_API_ENDPOINT || 'https://api.dify.ai/v1/chat-messages'
const WORKFLOW_ENDPOINT = process.env.DIFY_WORKFLOW_API_ENDPOINT || 'https://api.dify.ai/v1/workflows/run'

export async function sendChatMessage(params: {
  query: string
  conversationId?: string
  user: string
  inputs: { user_name: string; chapter_selection: string }
}): Promise<Response> {
  const body: DifyChatRequest = {
    query: params.query,
    inputs: params.inputs,
    user: params.user,
    response_mode: 'streaming',
    ...(params.conversationId && { conversation_id: params.conversationId }),
  }

  const res = await fetch(CHAT_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.DIFY_CHAT_API_KEY}`,
    },
    body: JSON.stringify(body),
  })

  if (!res.ok) {
    const errorText = await res.text()
    throw new Error(`Dify chat API error ${res.status}: ${errorText}`)
  }

  return res
}

export async function generateEssay(params: {
  chatHistory: string
  user: string
}): Promise<{ title: string; contentMd: string }> {
  const body: DifyWorkflowRequest = {
    inputs: { chat_history: params.chatHistory },
    user: params.user,
    response_mode: 'blocking',
  }

  const res = await fetch(WORKFLOW_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.DIFY_ESSAY_API_KEY}`,
    },
    body: JSON.stringify(body),
  })

  if (!res.ok) {
    const errorText = await res.text()
    throw new Error(`Dify workflow API error ${res.status}: ${errorText}`)
  }

  const json = (await res.json()) as DifyWorkflowResponse
  return {
    title: json.data.outputs.structured_output.title,
    contentMd: json.data.outputs.structured_output.contentMd,
  }
}
