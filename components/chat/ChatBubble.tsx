'use client'

interface ChatBubbleProps {
  role: 'user' | 'assistant'
  content: string
  isStreaming?: boolean
}

export default function ChatBubble({ role, content, isStreaming }: ChatBubbleProps) {
  const isAssistant = role === 'assistant'

  return (
    <div className={`flex ${isAssistant ? 'justify-start' : 'justify-end'} mb-4`}>
      <div
        className={`max-w-[80%] px-4 py-3 rounded-2xl whitespace-pre-wrap break-words ${
          isAssistant
            ? 'bg-transparent text-foreground'
            : 'bg-gray-light text-foreground'
        }`}
        style={{
          fontFamily: isAssistant ? 'var(--font-ridi)' : 'var(--font-pretendard)',
          fontSize: '16px',
          lineHeight: '1.7',
          fontWeight: 400,
        }}
      >
        {content}
        {isStreaming && isAssistant && (
          <>
            <span
              className="inline-block w-0.5 h-4 ml-0.5 align-middle"
              style={{
                backgroundColor: 'var(--foreground)',
                animation: 'caret-blink 1.06s step-end infinite',
              }}
            />
            {!content && (
              <span className="ml-2 text-foreground/30" style={{ fontSize: '14px' }}>
                생각 중입니다.
              </span>
            )}
          </>
        )}
      </div>
    </div>
  )
}
