'use client'

import { useState, useCallback, useRef, useEffect } from 'react'
import type { ChatMessage } from '@/types/dify'
import { saveGuestData, loadGuestData } from '@/utils/guestStorage'

interface UseChatOptions {
  sessionId?: string
  chapterTitle: string
  userName: string
  isGuest: boolean
  initialMessages?: ChatMessage[]
  initialConversationId?: string
}

interface UseChatReturn {
  messages: ChatMessage[]
  turnCount: number
  isStreaming: boolean
  isChatComplete: boolean
  sendMessage: (content: string) => Promise<void>
  error: string | null
}

export function useChat(options: UseChatOptions): UseChatReturn {
  const {
    sessionId,
    chapterTitle,
    userName,
    isGuest,
    initialMessages = [],
    initialConversationId,
  } = options

  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages)
  const [isStreaming, setIsStreaming] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const conversationIdRef = useRef<string | undefined>(initialConversationId)
  const hasSentTriggerRef = useRef(false)
  const isInitializedRef = useRef(false)

  // turnCount = number of completed assistant responses (with actual content)
  const turnCount = messages.filter((m) => m.role === 'assistant' && m.content).length
  const isChatComplete = turnCount >= 6

  const sendMessage = useCallback(
    async (content: string, isTrigger = false) => {
      if (isStreaming || isChatComplete) return

      setError(null)

      // Add user message to list (but not the trigger message)
      if (!isTrigger) {
        setMessages((prev) => [...prev, { role: 'user', content }])
      }

      setIsStreaming(true)

      // Add empty assistant message for streaming
      setMessages((prev) => [...prev, { role: 'assistant', content: '' }])

      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            query: content,
            conversationId: conversationIdRef.current,
            sessionId,
            userName,
            chapterTitle,
            isGuest,
          }),
        })

        if (!res.ok) {
          const errData = await res.json()
          throw new Error(errData.error || 'Chat request failed')
        }

        if (!res.body) {
          throw new Error('No response body')
        }

        const reader = res.body.getReader()
        const decoder = new TextDecoder()
        let buffer = ''
        let fullAnswer = ''

        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          buffer += decoder.decode(value, { stream: true })
          const lines = buffer.split('\n')
          buffer = lines.pop() || ''

          for (const line of lines) {
            if (!line.startsWith('data: ')) continue
            const jsonStr = line.slice(6).trim()
            if (!jsonStr) continue
            try {
              const event = JSON.parse(jsonStr)
              if (event.event === 'message' && event.answer) {
                fullAnswer += event.answer
                const currentAnswer = fullAnswer
                setMessages((prev) => {
                  const updated = [...prev]
                  updated[updated.length - 1] = {
                    role: 'assistant',
                    content: currentAnswer,
                  }
                  return updated
                })
              }
              if (event.event === 'message_end' && event.conversation_id) {
                conversationIdRef.current = event.conversation_id
              }
            } catch {
              // ignore partial JSON
            }
          }
        }

        // Update guest storage after each exchange
        if (isGuest) {
          setMessages((prev) => {
            const guestData = loadGuestData()
            guestData.chapter1.messages = prev
            guestData.chapter1.conversationId = conversationIdRef.current
            guestData.chapter1.userName = userName
            saveGuestData(guestData)
            return prev
          })
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error')
        // Remove the empty assistant message on error
        setMessages((prev) => {
          if (prev[prev.length - 1]?.role === 'assistant' && prev[prev.length - 1]?.content === '') {
            return prev.slice(0, -1)
          }
          return prev
        })
      } finally {
        setIsStreaming(false)
      }
    },
    [isStreaming, isChatComplete, sessionId, userName, chapterTitle, isGuest]
  )

  // Auto-send trigger message on mount (AI speaks first)
  useEffect(() => {
    if (isInitializedRef.current) return
    isInitializedRef.current = true

    // Don't send trigger if we already have messages (resuming)
    if (initialMessages.length > 0) return

    if (!hasSentTriggerRef.current) {
      hasSentTriggerRef.current = true
      sendMessage('시작', true)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return {
    messages,
    turnCount,
    isStreaming,
    isChatComplete,
    sendMessage,
    error,
  }
}
