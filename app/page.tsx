'use client';

import LoginButton from '@/components/LoginButton';

export default function Home() {
  return (
    <main className="min-h-screen bg-background flex flex-col items-center justify-center px-6">
      <section className="max-w-2xl text-center space-y-8">
        {/* Hero Title */}
        <h1
          className="text-[40px] leading-tight"
          style={{ fontFamily: 'var(--font-ridi)' }}
        >
          당신의 기억으로<br />엄마의 책을 만들어드립니다
        </h1>

        {/* Subtitle */}
        <p className="text-lg text-foreground/70">
          AI 작가 &lsquo;문&rsquo;과의 채팅으로 시작하는<br />
          세상에 단 하나뿐인 기록
        </p>

        {/* CTA Button */}
        <button
          className="bg-accent text-white px-8 py-4 rounded-md hover:opacity-90 transition-opacity"
          onClick={() => window.location.href = '/trial'}
        >
          무료로 시작하기
        </button>

        {/* Login Link */}
        <div className="pt-4 space-y-3">
          <p className="text-sm text-foreground/50">이미 가입하셨나요?</p>
          <LoginButton />
        </div>
      </section>
    </main>
  );
}
