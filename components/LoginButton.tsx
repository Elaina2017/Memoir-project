'use client'

import { createClient } from '@/utils/supabase/client'

export default function LoginButton() {
  const handleLogin = async () => {
    const supabase = createClient()
    await supabase.auth.signInWithOAuth({
      provider: 'kakao',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
        queryParams: {
          scope: 'account_email,profile_nickname',
        },
      },
    })
  }

  return (
    <button
      onClick={handleLogin}
      className="flex items-center justify-center gap-2 px-6 py-3 rounded-md font-medium transition-opacity hover:opacity-90"
      style={{ backgroundColor: '#FEE500', color: '#000000' }}
    >
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M9 0.5C4.029 0.5 0 3.632 0 7.5C0 9.966 1.595 12.127 4.013 13.397L2.996 17.052C2.93 17.282 3.194 17.466 3.392 17.33L7.695 14.407C8.126 14.452 8.56 14.5 9 14.5C13.971 14.5 18 11.368 18 7.5C18 3.632 13.971 0.5 9 0.5Z"
          fill="#000000"
        />
      </svg>
      카카오로 시작하기
    </button>
  )
}
