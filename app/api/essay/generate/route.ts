import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { generateEssay } from '@/utils/dify'
import type { ChatMessage } from '@/types/dify'

export async function POST(request: NextRequest) {
  const body = await request.json()
  const { sessionId, chatHistory, isGuest } = body as {
    sessionId?: string
    chatHistory: ChatMessage[]
    isGuest: boolean
  }

  let userId = 'guest'
  let messages = chatHistory

  if (!isGuest) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    userId = user.id

    // Load chat logs from DB for authenticated users
    if (sessionId) {
      const { data: session } = await supabase
        .from('sessions')
        .select('user_id')
        .eq('id', sessionId)
        .single()
      if (!session || session.user_id !== user.id) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
      }

      const { data: logs } = await supabase
        .from('chat_logs')
        .select('role, content')
        .eq('session_id', sessionId)
        .order('created_at', { ascending: true })

      if (logs && logs.length > 0) {
        messages = logs.map((log) => ({
          role: log.role as 'user' | 'assistant',
          content: log.content,
        }))
      }
    }
  }

  // Format chat history as string
  const chatHistoryStr = messages
    .map((m) => `${m.role === 'user' ? '사용자' : 'AI'}: ${m.content}`)
    .join('\n\n')

  try {
    const result = await generateEssay({
      chatHistory: chatHistoryStr,
      user: userId,
    })

    // Save essay to DB for authenticated users
    if (!isGuest && sessionId) {
      const supabase = await createClient()

      // Upsert essay (update if exists, insert if not)
      const { data: existing } = await supabase
        .from('essays')
        .select('id')
        .eq('session_id', sessionId)
        .single()

      if (existing) {
        await supabase
          .from('essays')
          .update({
            title: result.title,
            content_md: result.contentMd,
          })
          .eq('id', existing.id)
      } else {
        await supabase.from('essays').insert({
          session_id: sessionId,
          title: result.title,
          content_md: result.contentMd,
        })
      }

      // Update session status
      await supabase
        .from('sessions')
        .update({ status: 'done' })
        .eq('id', sessionId)
    }

    return NextResponse.json(result)
  } catch (err) {
    console.error('Essay generation error:', err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Internal server error' },
      { status: 500 }
    )
  }
}
