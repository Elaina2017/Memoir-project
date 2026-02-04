'use client'

import { useState } from 'react'

interface EssayResultProps {
  title: string
  contentMd: string
  isGuest?: boolean
  onRegenerate?: () => Promise<void>
  onTitleRegenerate?: () => Promise<void>
  onSave?: (title: string, contentMd: string) => Promise<void>
}

export default function EssayResult({
  title: initialTitle,
  contentMd: initialContent,
  isGuest,
  onRegenerate,
  onTitleRegenerate,
  onSave,
}: EssayResultProps) {
  const [title, setTitle] = useState(initialTitle)
  const [content, setContent] = useState(initialContent)
  const [essayRegenCount, setEssayRegenCount] = useState(0)
  const [titleRegenCount, setTitleRegenCount] = useState(0)
  const [isRegenerating, setIsRegenerating] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isEditingTitle, setIsEditingTitle] = useState(false)

  const maxRegen = 3

  const handleEssayRegenerate = async () => {
    if (essayRegenCount >= maxRegen || !onRegenerate) return
    setIsRegenerating(true)
    try {
      await onRegenerate()
      setEssayRegenCount((c) => c + 1)
    } finally {
      setIsRegenerating(false)
    }
  }

  const handleTitleRegenerate = async () => {
    if (titleRegenCount >= maxRegen || !onTitleRegenerate) return
    setIsRegenerating(true)
    try {
      await onTitleRegenerate()
      setTitleRegenCount((c) => c + 1)
    } finally {
      setIsRegenerating(false)
    }
  }

  const handleSave = async () => {
    if (!onSave) return
    setIsSaving(true)
    try {
      await onSave(title, content)
    } finally {
      setIsSaving(false)
    }
  }

  // Render content as paragraphs split by double newlines
  const paragraphs = content.split(/\n\n+/)

  return (
    <div className="flex-1 flex flex-col px-6 py-8 max-w-2xl mx-auto w-full">
      {/* Title */}
      <div className="mb-8">
        {isEditingTitle ? (
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={() => setIsEditingTitle(false)}
            onKeyDown={(e) => e.key === 'Enter' && setIsEditingTitle(false)}
            autoFocus
            className="w-full text-2xl font-medium border-b-2 border-accent outline-none bg-transparent"
            style={{ fontFamily: 'var(--font-ridi)' }}
          />
        ) : (
          <h1
            onClick={() => !isGuest && setIsEditingTitle(true)}
            className={`text-2xl font-medium ${!isGuest ? 'cursor-pointer hover:text-accent transition-colors' : ''}`}
            style={{ fontFamily: 'var(--font-ridi)' }}
          >
            {title}
          </h1>
        )}
      </div>

      {/* Content - editable textarea for auth users, read-only for guests */}
      {isGuest ? (
        <div className="flex-1 space-y-4 mb-8" style={{ fontFamily: 'var(--font-ridi)', fontSize: '16px', lineHeight: '1.8' }}>
          {paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      ) : (
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="flex-1 w-full resize-none border border-foreground/10 rounded-lg p-4 mb-8 outline-none focus:border-accent transition-colors bg-transparent"
          style={{ fontFamily: 'var(--font-ridi)', fontSize: '16px', lineHeight: '1.8', minHeight: '300px' }}
        />
      )}

      {/* Action buttons (only for authenticated users) */}
      {!isGuest && (
        <div className="flex flex-wrap gap-3 justify-center">
          {onRegenerate && (
            <button
              onClick={handleEssayRegenerate}
              disabled={essayRegenCount >= maxRegen || isRegenerating}
              className="px-5 py-2.5 rounded-full border border-foreground/20 text-sm transition-opacity disabled:opacity-30 hover:border-accent"
              style={{ fontFamily: 'var(--font-pretendard)' }}
            >
              에세이 다시 집필하기 ({maxRegen - essayRegenCount}회 남음)
            </button>
          )}

          {onTitleRegenerate && (
            <button
              onClick={handleTitleRegenerate}
              disabled={titleRegenCount >= maxRegen || isRegenerating}
              className="px-5 py-2.5 rounded-full border border-foreground/20 text-sm transition-opacity disabled:opacity-30 hover:border-accent"
              style={{ fontFamily: 'var(--font-pretendard)' }}
            >
              제목 다시 생성하기 ({maxRegen - titleRegenCount}회 남음)
            </button>
          )}

          {onSave && (
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="px-6 py-2.5 rounded-full text-white text-sm font-medium transition-opacity disabled:opacity-50 hover:opacity-90"
              style={{ backgroundColor: 'var(--accent)', fontFamily: 'var(--font-pretendard)' }}
            >
              {isSaving ? '저장 중...' : '저장하기'}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
