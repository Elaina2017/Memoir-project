'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import ChatWindow from '@/components/chat/ChatWindow'
import EssayPending from '@/components/essay/EssayPending'
import EssayResult from '@/components/essay/EssayResult'
import type { ChatMessage } from '@/types/dify'

type ViewMode = 'loading' | 'name-input' | 'chat' | 'generating' | 'essay'

export default function EssaySessionPage() {
  const params = useParams()
  const router = useRouter()
  const sessionId = params.sessionId as string

  const [viewMode, setViewMode] = useState<ViewMode>('loading')
  const [chapterTitle, setChapterTitle] = useState('')
  const [userName, setUserName] = useState('')
  const [conversationId, setConversationId] = useState<string | undefined>()
  const [initialMessages, setInitialMessages] = useState<ChatMessage[]>([])
  const [essay, setEssay] = useState<{ title: string; contentMd: string } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [nameInput, setNameInput] = useState('')
  const [userId, setUserId] = useState('')

  useEffect(() => {
    loadSessionData()
  }, [sessionId]) // eslint-disable-line react-hooks/exhaustive-deps

  async function loadSessionData() {
    const supabase = createClient()

    // Verify auth
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      router.push('/')
      return
    }

    // Load session
    const { data: session, error: sessionErr } = await supabase
      .from('sessions')
      .select('*')
      .eq('id', sessionId)
      .single()

    if (sessionErr || !session) {
      setError('세션을 찾을 수 없습니다.')
      return
    }

    if (session.user_id !== user.id) {
      setError('접근 권한이 없습니다.')
      return
    }

    // Load chapter title
    const { data: chapter } = await supabase
      .from('chapters')
      .select('title')
      .eq('id', session.chapter_id)
      .single()

    setChapterTitle(chapter?.title || '')
    setConversationId(session.dify_conversation_id || undefined)

    // Load user nickname
    const { data: userData } = await supabase
      .from('users')
      .select('nickname')
      .eq('id', user.id)
      .single()

    setUserId(user.id)

    // If no nickname set, ask for name first
    if (!userData?.nickname) {
      setChapterTitle(chapter?.title || '')
      setConversationId(session.dify_conversation_id || undefined)
      setViewMode('name-input')
      return
    }

    setUserName(userData.nickname)

    // Determine view based on session status
    if (session.status === 'done') {
      // Load existing essay
      const { data: essayData } = await supabase
        .from('essays')
        .select('title, content_md')
        .eq('session_id', sessionId)
        .single()

      if (essayData) {
        setEssay({ title: essayData.title || '', contentMd: essayData.content_md || '' })
        setViewMode('essay')
      } else {
        setViewMode('chat')
      }
    } else if (session.status === 'ing') {
      // Load existing chat logs and resume
      const { data: logs } = await supabase
        .from('chat_logs')
        .select('role, content')
        .eq('session_id', sessionId)
        .order('created_at', { ascending: true })

      if (logs && logs.length > 0) {
        setInitialMessages(
          logs.map((l) => ({ role: l.role as 'user' | 'assistant', content: l.content }))
        )
      }
      setViewMode('chat')
    } else {
      // status = 'ready' — start fresh
      setViewMode('chat')
    }
  }

  const handleNameSubmit = async () => {
    const trimmed = nameInput.trim()
    if (!trimmed) return

    const supabase = createClient()
    await supabase
      .from('users')
      .update({ nickname: trimmed })
      .eq('id', userId)

    setUserName(trimmed)
    // Reload session data to determine correct view
    loadSessionData()
  }

  const handleEssayRequest = async (messages: ChatMessage[]) => {
    setViewMode('generating')

    try {
      const res = await fetch('/api/essay/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          chatHistory: messages,
          isGuest: false,
        }),
      })

      if (!res.ok) {
        const errData = await res.json()
        throw new Error(errData.error || 'Essay generation failed')
      }

      const result = await res.json()
      setEssay(result)
      setViewMode('essay')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Essay generation failed')
      setViewMode('chat')
    }
  }

  const handleRegenerate = async () => {
    setViewMode('generating')
    try {
      const res = await fetch('/api/essay/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          chatHistory: [],
          isGuest: false,
        }),
      })

      if (!res.ok) throw new Error('Regeneration failed')

      const result = await res.json()
      setEssay(result)
      setViewMode('essay')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Regeneration failed')
      setViewMode('essay')
    }
  }

  const handleSave = async (title: string, contentMd: string) => {
    const supabase = createClient()

    const { data: existing } = await supabase
      .from('essays')
      .select('id')
      .eq('session_id', sessionId)
      .single()

    if (existing) {
      await supabase
        .from('essays')
        .update({ title, content_md: contentMd })
        .eq('id', existing.id)
    }
  }

  if (error) {
    return (
      <main className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-error mb-4">{error}</p>
          <button
            onClick={() => router.push('/dashboard')}
            className="text-accent hover:underline"
          >
            대시보드로 돌아가기
          </button>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-foreground/10">
        <button
          onClick={() => router.push('/dashboard')}
          className="text-lg font-medium hover:opacity-70 transition-opacity"
          style={{ fontFamily: 'var(--font-ridi)' }}
        >
          Memoir
        </button>
        <span className="text-sm text-foreground/50">{chapterTitle}</span>
      </header>

      {/* Content */}
      {viewMode === 'loading' && (
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-pulse text-foreground/40">불러오는 중...</div>
        </div>
      )}

      {viewMode === 'name-input' && (
        <section className="flex-1 flex flex-col items-center justify-center px-6">
          <p
            className="text-xl mb-8 text-center"
            style={{ fontFamily: 'var(--font-ridi)', lineHeight: '1.7' }}
          >
            대화를 시작하기 전에,<br />이름을 알려주세요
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

      {viewMode === 'chat' && (
        <ChatWindow
          sessionId={sessionId}
          chapterTitle={chapterTitle}
          userName={userName}
          isGuest={false}
          initialMessages={initialMessages}
          initialConversationId={conversationId}
          onEssayRequest={handleEssayRequest}
        />
      )}

      {viewMode === 'generating' && <EssayPending />}

      {viewMode === 'essay' && essay && (
        <EssayResult
          title={essay.title}
          contentMd={essay.contentMd}
          onRegenerate={handleRegenerate}
          onSave={handleSave}
        />
      )}
    </main>
  )
}
