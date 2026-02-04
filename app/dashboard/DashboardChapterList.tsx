'use client'

import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'

interface ChapterInfo {
  id: number
  title: string
  description: string | null
  sessionId: string | null
  sessionStatus: string | null
  statusLabel: string
  statusColor: string
}

export default function DashboardChapterList({ chapters }: { chapters: ChapterInfo[] }) {
  const router = useRouter()

  const handleChapterClick = async (chapter: ChapterInfo) => {
    // Ch.10 (epilogue) — future implementation
    if (chapter.id === 10) return

    if (chapter.sessionId) {
      // Existing session — navigate to it
      router.push(`/essay/${chapter.sessionId}`)
    } else {
      // Create new session
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data: newSession, error } = await supabase
        .from('sessions')
        .insert({
          user_id: user.id,
          chapter_id: chapter.id,
          status: 'ready',
        })
        .select('id')
        .single()

      if (error || !newSession) {
        console.error('Failed to create session:', error)
        return
      }

      router.push(`/essay/${newSession.id}`)
    }
  }

  return (
    <div className="space-y-4">
      {chapters.map((ch) => (
        <button
          key={ch.id}
          onClick={() => handleChapterClick(ch)}
          disabled={ch.id === 10}
          className="w-full text-left p-4 rounded-lg border border-foreground/10 hover:border-accent/50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <div className="flex items-center justify-between">
            <span className="font-medium">{ch.title}</span>
            <span className={`text-sm ${ch.statusColor}`}>
              {ch.id === 10 ? 'AI 생성 전용 (추후)' : ch.statusLabel}
            </span>
          </div>
          {ch.description && (
            <p className="text-sm text-foreground/50 mt-1">{ch.description}</p>
          )}
        </button>
      ))}
    </div>
  )
}
