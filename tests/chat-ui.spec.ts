import { test, expect } from '@playwright/test'

test.describe('Chat UI Tests', () => {
  test('trial page loads and shows name input', async ({ page }) => {
    await page.goto('http://localhost:3000/trial')

    // Wait for page to load
    await page.waitForLoadState('networkidle')

    // Take screenshot
    await page.screenshot({ path: 'tests/screenshots/trial-page.png', fullPage: true })

    // Check for name input
    const nameInput = page.locator('input[placeholder="이름"]')
    await expect(nameInput).toBeVisible()
  })

  test('check ChatBubble font-weight', async ({ page }) => {
    await page.goto('http://localhost:3000/trial')
    await page.waitForLoadState('networkidle')

    // Enter name to start chat
    const nameInput = page.locator('input[placeholder="이름"]')
    await nameInput.fill('테스트')
    await page.click('button:has-text("시작하기")')

    // Wait for chat to initialize (AI first message)
    await page.waitForTimeout(3000)

    // Take screenshot of chat
    await page.screenshot({ path: 'tests/screenshots/chat-started.png', fullPage: true })

    // Check if assistant message exists
    const assistantBubble = page.locator('div').filter({ hasText: /생각 중입니다/ }).first()

    // Get computed style
    const fontWeight = await assistantBubble.evaluate((el) => {
      return window.getComputedStyle(el).fontWeight
    }).catch(() => 'not found')

    console.log('Assistant bubble font-weight:', fontWeight)
  })
})
