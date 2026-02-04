'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import ChatWindow from '@/components/chat/ChatWindow'
import EssayPending from '@/components/essay/EssayPending'
import EssayResult from '@/components/essay/EssayResult'
import LoginButton from '@/components/LoginButton'
import { loadGuestData, saveGuestData } from '@/utils/guestStorage'
import type { ChatMessage } from '@/types/dify'

type TrialStep = 'name' | 'chat' | 'generating' | 'essay'

export default function TrialPage() {
  const [step, setStep] = useState<TrialStep>('name')
  const [userName, setUserName] = useState('')
  const [nameInput, setNameInput] = useState('')
  const [essay, setEssay] = useState<{ title: string; contentMd: string } | null>(null)
  const [initialMessages, setInitialMessages] = useState<ChatMessage[]>([])
  const [initialConversationId, setInitialConversationId] = useState<string | undefined>()

  // Restore guest data on mount
  useEffect(() => {
    const data = loadGuestData()
    if (data.chapter1.userName) {
      setUserName(data.chapter1.userName)
      setNameInput(data.chapter1.userName)
    }
    if (data.chapter1.messages.length > 0) {
      setInitialMessages(data.chapter1.messages)
      setInitialConversationId(data.chapter1.conversationId)
      setStep('chat')
    }
    if (data.chapter1.essay) {
      setEssay(data.chapter1.essay)
      setStep('essay')
    }
  }, [])

  const handleNameSubmit = () => {
    const trimmed = nameInput.trim()
    if (!trimmed) return
    setUserName(trimmed)
    const data = loadGuestData()
    data.chapter1.userName = trimmed
    saveGuestData(data)
    setStep('chat')
  }

  const handleEssayRequest = async (messages: ChatMessage[]) => {
    setStep('generating')

    try {
      const res = await fetch('/api/essay/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chatHistory: messages,
          isGuest: true,
        }),
      })

      if (!res.ok) throw new Error('Essay generation failed')

      const result = await res.json()
      setEssay(result)

      // Save to guest storage
      const data = loadGuestData()
      data.chapter1.essay = result
      saveGuestData(data)

      setStep('essay')
    } catch {
      // Fall back to chat on error
      setStep('chat')
    }
  }

  return (
    <main className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-foreground/10">
        <Link href="/" className="text-lg font-medium" style={{ fontFamily: 'var(--font-ridi)' }}>
          Memoir
        </Link>
        <span className="text-sm text-foreground/50">Ch.1 무료 체험</span>
      </header>

      {/* Name input step */}
      {step === 'name' && (
        <section className="flex-1 flex flex-col items-center justify-center px-6">
          <p
            className="text-xl mb-8 text-center"
            style={{ fontFamily: 'var(--font-ridi)', lineHeight: '1.7' }}
          >
            이름을 알려주세요
          </p>
          <div className="w-full max-w-xs">
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleNameSubmit()}
              placeholder="이름"
              className="w-full border-b-2 border-foreground/20 focus:border-accent outline-none bg-transparent text-center text-lg py-2 transition-colors"
              style={{ fontFamily: 'var(--font-pretendard)' }}
              autoFocus
            />
            <button
              onClick={handleNameSubmit}
              disabled={!nameInput.trim()}
              className="w-full mt-6 py-3 rounded-full text-white font-medium transition-opacity hover:opacity-90 disabled:opacity-30"
              style={{ backgroundColor: 'var(--accent)', fontFamily: 'var(--font-pretendard)' }}
            >
              시작하기
            </button>
          </div>
        </section>
      )}

      {/* Chat step */}
      {step === 'chat' && (
        <ChatWindow
          chapterTitle="부엌의 온도"
          userName={userName}
          isGuest={true}
          initialMessages={initialMessages}
          initialConversationId={initialConversationId}
          onEssayRequest={handleEssayRequest}
        />
      )}

      {/* Generating step */}
      {step === 'generating' && <EssayPending />}

      {/* Essay step */}
      {step === 'essay' && essay && (
        <>
          <EssayResult
            title={essay.title}
            contentMd={essay.contentMd}
            isGuest={true}
          />
          <footer className="px-6 py-6 border-t border-foreground/10 text-center">
            <p className="text-sm text-foreground/60 mb-3">
              체험이 마음에 드셨나요?
            </p>
            <LoginButton />
            <p className="text-xs text-foreground/40 mt-2">
              로그인하고 전체 챕터 이용하기
            </p>
          </footer>
        </>
      )}

      {/* Bottom CTA for chat step */}
      {step === 'chat' && (
        <footer className="px-6 py-3 border-t border-foreground/10 text-center">
          <Link href="/" className="text-accent hover:underline text-xs">
            로그인하고 전체 챕터 이용하기
          </Link>
        </footer>
      )}
    </main>
  )
}
