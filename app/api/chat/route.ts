import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { sendChatMessage } from '@/utils/dify'

export async function POST(request: NextRequest) {
  const body = await request.json()
  const { query, conversationId, sessionId, userName, chapterTitle, isGuest } = body as {
    query: string
    conversationId?: string
    sessionId?: string
    userName: string
    chapterTitle: string
    isGuest: boolean
  }

  let userId = 'guest'

  if (!isGuest) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    userId = user.id

    // Verify session ownership
    if (sessionId) {
      const { data: session } = await supabase
        .from('sessions')
        .select('user_id')
        .eq('id', sessionId)
        .single()
      if (!session || session.user_id !== user.id) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
      }
    }
  }

  try {
    const difyResponse = await sendChatMessage({
      query,
      conversationId,
      user: userId,
      inputs: { user_name: userName, chapter_selection: chapterTitle },
    })

    if (!difyResponse.body) {
      return NextResponse.json({ error: 'No response body from Dify' }, { status: 502 })
    }

    // Create a TransformStream to intercept SSE events for DB saving
    const { readable, writable } = new TransformStream()
    const writer = writable.getWriter()
    const reader = difyResponse.body.getReader()
    const decoder = new TextDecoder()

    let fullAnswer = ''
    let difyConversationId = conversationId || ''

    // Process stream in the background
    ;(async () => {
      try {
        let buffer = ''
        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          const chunk = decoder.decode(value, { stream: true })
          // Forward raw chunk to client
          await writer.write(new TextEncoder().encode(chunk))

          // Parse SSE events for DB saving
          buffer += chunk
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
              }
              if (event.event === 'message_end') {
                difyConversationId = event.conversation_id || difyConversationId
              }
            } catch {
              // ignore parse errors for partial JSON
            }
          }
        }

        // After stream ends, save to DB for authenticated users
        if (!isGuest && sessionId) {
          const supabase = await createClient()

          // Save user message
          await supabase.from('chat_logs').insert({
            session_id: sessionId,
            role: 'user',
            content: query,
          })

          // Save assistant message
          if (fullAnswer) {
            await supabase.from('chat_logs').insert({
              session_id: sessionId,
              role: 'assistant',
              content: fullAnswer,
            })
          }

          // Update conversation ID on first turn
          if (difyConversationId) {
            await supabase
              .from('sessions')
              .update({
                dify_conversation_id: difyConversationId,
                status: 'ing',
              })
              .eq('id', sessionId)
          }
        }
      } catch (err) {
        console.error('Stream processing error:', err)
      } finally {
        await writer.close()
      }
    })()

    return new Response(readable, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      },
    })
  } catch (err) {
    console.error('Chat API error:', err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Internal server error' },
      { status: 500 }
    )
  }
}
