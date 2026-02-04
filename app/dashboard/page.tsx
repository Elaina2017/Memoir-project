import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import LogoutButton from '@/components/LogoutButton'
import DashboardChapterList from './DashboardChapterList'

export const metadata = {
  title: 'Memoir — 대시보드',
}

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/')
  }

  // Load all chapters
  const { data: chapters } = await supabase
    .from('chapters')
    .select('id, title, description')
    .order('id', { ascending: true })

  // Load user's sessions
  const { data: sessions } = await supabase
    .from('sessions')
    .select('id, chapter_id, status')
    .eq('user_id', user.id)

  const chaptersWithStatus = (chapters || []).map((ch) => {
    const session = sessions?.find((s) => s.chapter_id === ch.id)
    let statusLabel: string
    let statusColor: string

    if (!session) {
      statusLabel = '시작 전'
      statusColor = 'text-foreground/30'
    } else if (session.status === 'done') {
      statusLabel = '완료'
      statusColor = 'text-accent'
    } else {
      statusLabel = '진행 중'
      statusColor = 'text-foreground/60'
    }

    return {
      id: ch.id,
      title: ch.title,
      description: ch.description,
      sessionId: session?.id || null,
      sessionStatus: session?.status || null,
      statusLabel,
      statusColor,
    }
  })

  return (
    <main className="min-h-screen bg-background flex flex-col">
      <header className="flex items-center justify-between px-6 py-4 border-b border-foreground/10">
        <h1 className="text-lg font-medium" style={{ fontFamily: 'var(--font-ridi)' }}>
          Memoir
        </h1>
        <LogoutButton />
      </header>

      <section className="flex-1 px-6 py-8 max-w-2xl mx-auto w-full">
        <h2 className="text-xl font-medium mb-6" style={{ fontFamily: 'var(--font-ridi)' }}>
          나의 챕터
        </h2>
        <DashboardChapterList chapters={chaptersWithStatus} />
      </section>
    </main>
  )
}
