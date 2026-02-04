import { type NextRequest, NextResponse } from 'next/server'
import { updateSession } from './utils/supabase/middleware'

// 공개 경로 — 인증 불필요
const publicPaths = ['/', '/trial', '/auth']

function isPublic(pathname: string) {
  return publicPaths.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`)
  )
}

// 인증 필요 경로
const protectedPaths = ['/dashboard', '/essay', '/order']

function isProtected(pathname: string) {
  return protectedPaths.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`)
  )
}

// 관리자 전용 경로
function isAdmin(pathname: string) {
  return pathname === '/admin' || pathname.startsWith('/admin/')
}

export async function middleware(request: NextRequest) {
  const { response, user, role } = await updateSession(request)
  const { pathname } = request.nextUrl

  // 공개 경로는 그대로 통과
  if (isPublic(pathname)) {
    return response
  }

  // 관리자 경로: 인증 + role=admin 필요
  if (isAdmin(pathname)) {
    if (!user) {
      return NextResponse.redirect(new URL('/', request.url))
    }
    if (role !== 'admin') {
      return NextResponse.redirect(new URL('/dashboard', request.url))
    }
    return response
  }

  // 보호 경로: 인증 필요
  if (isProtected(pathname)) {
    if (!user) {
      return NextResponse.redirect(new URL('/', request.url))
    }
    return response
  }

  return response
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
