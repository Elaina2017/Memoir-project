const GUEST_KEY = 'memoir_guest_data'

export interface GuestData {
  chapter1: {
    messages: { role: 'user' | 'assistant'; content: string }[]
    conversationId?: string
    essay?: { title: string; contentMd: string }
    userName?: string
  }
}

const defaultData: GuestData = {
  chapter1: { messages: [] },
}

export function saveGuestData(data: GuestData): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(GUEST_KEY, JSON.stringify(data))
}

export function loadGuestData(): GuestData {
  if (typeof window === 'undefined') return defaultData
  const raw = localStorage.getItem(GUEST_KEY)
  if (!raw) return defaultData
  try {
    return JSON.parse(raw) as GuestData
  } catch {
    return defaultData
  }
}

export function clearGuestData(): void {
  if (typeof window === 'undefined') return
  localStorage.removeItem(GUEST_KEY)
}

export function hasGuestData(): boolean {
  if (typeof window === 'undefined') return false
  const data = loadGuestData()
  return data.chapter1.messages.length > 0
}
