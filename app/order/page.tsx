import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import LogoutButton from '@/components/LogoutButton'

export const metadata = {
  title: 'Memoir — 결제',
}

export default async function OrderPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/')
  }

  return (
    <main className="min-h-screen bg-background flex flex-col items-center justify-center px-6">
      <section className="max-w-md w-full text-center space-y-8">
        <h1
          className="text-2xl"
          style={{ fontFamily: 'var(--font-ridi)' }}
        >
          엄마의 향기, 시작하기
        </h1>

        <div className="p-6 rounded-lg border border-foreground/10 space-y-2">
          <p className="text-foreground/60 text-sm">전체 챕터 + PDF 제작</p>
          <p className="text-3xl font-bold">59,000원</p>
        </div>

        {/* Toss 결제 위젯 — M4에서 구현 */}
        <div className="p-4 rounded-lg bg-gray-light text-foreground/40 text-sm">
          결제 기능 준비 중입니다.
        </div>

        <div className="flex justify-center">
          <LogoutButton />
        </div>
      </section>
    </main>
  )
}
