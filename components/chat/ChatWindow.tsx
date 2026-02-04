'use client'

import { useRef, useEffect } from 'react'
import { useChat } from '@/hooks/useChat'
import ChatBubble from './ChatBubble'
import ChatInput from './ChatInput'
import type { ChatMessage } from '@/types/dify'

interface ChatWindowProps {
  sessionId?: string
  chapterTitle: string
  userName: string
  isGuest: boolean
  initialMessages?: ChatMessage[]
  initialConversationId?: string
  onEssayRequest?: (messages: ChatMessage[]) => void
}

export default function ChatWindow({
  sessionId,
  chapterTitle,
  userName,
  isGuest,
  initialMessages,
  initialConversationId,
  onEssayRequest,
}: ChatWindowProps) {
  const { messages, isStreaming, isChatComplete, sendMessage, error } = useChat({
    sessionId,
    chapterTitle,
    userName,
    isGuest,
    initialMessages,
    initialConversationId,
  })

  const scrollRef = useRef<HTMLDivElement>(null)

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  return (
    <div className="flex flex-col flex-1 min-h-0">
      {/* Messages area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-6">
        {messages.map((msg, i) => (
          <ChatBubble
            key={i}
            role={msg.role}
            content={msg.content}
            isStreaming={isStreaming && i === messages.length - 1 && msg.role === 'assistant'}
          />
        ))}

        {error && (
          <div className="text-center text-error text-sm py-2">{error}</div>
        )}
      </div>

      {/* Input or "Start Writing" button */}
      {isChatComplete ? (
        <div className="px-4 py-6 text-center">
          <button
            onClick={() => onEssayRequest?.(messages)}
            className="px-8 py-3 rounded-full text-white font-medium transition-opacity hover:opacity-90"
            style={{
              backgroundColor: 'var(--accent)',
              fontFamily: 'var(--font-ridi)',
              fontSize: '16px',
            }}
          >
            집필시작하기
          </button>
        </div>
      ) : (
        <ChatInput
          onSend={(content) => sendMessage(content)}
          disabled={isStreaming}
          hidden={false}
        />
      )}
    </div>
  )
}
