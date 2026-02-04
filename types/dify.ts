export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

export interface DifyChatRequest {
  query: string
  conversation_id?: string
  inputs: {
    user_name: string
    chapter_selection: string
  }
  user: string
  response_mode: 'streaming'
}

export interface DifySSEEvent {
  event: 'message' | 'message_end' | 'message_replace' | 'error' | 'ping'
  answer?: string
  conversation_id?: string
  message_id?: string
  task_id?: string
  metadata?: Record<string, unknown>
}

export interface DifyWorkflowRequest {
  inputs: {
    chat_history: string
  }
  user: string
  response_mode: 'blocking'
}

export interface DifyWorkflowResponse {
  data: {
    outputs: {
      structured_output: {
        title: string
        contentMd: string
      }
    }
  }
}
