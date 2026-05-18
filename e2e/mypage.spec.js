import { test, expect } from '@playwright/test';
import { TEST_USER, loginAs, resetToLoggedOut } from './helpers.js';

test.describe('마이페이지 (MyPage)', () => {

  test.beforeEach(async ({ page }) => {
    await loginAs(page);
    await page.locator('.nav-link', { hasText: '마이페이지' }).click();
    await expect(page).toHaveURL('/mypage');
  });

  // ── 렌더링 ──────────────────────────────────────────
  test('프로필 카드 — 이름·이메일 표시', async ({ page }) => {
    await expect(page.locator('.mypage-profile-name')).toContainText(TEST_USER.name);
    await expect(page.locator('.mypage-profile-email')).toContainText(TEST_USER.email);
  });

  test('빠른 메뉴 4개 표시', async ({ page }) => {
    await expect(page.locator('.mypage-quick-item')).toHaveCount(4);
  });

  test('주문 내역 3건 표시', async ({ page }) => {
    await expect(page.locator('.mypage-order-card')).toHaveCount(3);
  });

  test('비로그인 상태에서 /mypage 접근 → /login 리다이렉트', async ({ page }) => {
    await resetToLoggedOut(page);
    await page.goto('/mypage');
    await expect(page).toHaveURL('/login');
  });

  // ── 이름 변경 ────────────────────────────────────────
  test('이름 변경 성공 → 프로필 카드·헤더 즉시 반영', async ({ page }) => {
    await page.locator('.mypage-edit-btn').click();
    await expect(page.locator('.mypage-edit-form')).toBeVisible();

    const nameInput = page.locator('.mypage-edit-input').first();
    await nameInput.clear();
    await nameInput.fill('변경된이름');
    await page.locator('.mypage-save-btn').click();

    await expect(page.locator('.mypage-profile-name')).toContainText('변경된이름');
    await expect(page.locator('.navbar-username')).toContainText('변경된이름');

    // 원복
    await page.locator('.mypage-edit-btn').click();
    const nameInput2 = page.locator('.mypage-edit-input').first();
    await nameInput2.clear();
    await nameInput2.fill(TEST_USER.name);
    await page.locator('.mypage-save-btn').click();
  });

  test('빈 이름으로 저장 → 에러 메시지 표시', async ({ page }) => {
    await page.locator('.mypage-edit-btn').click();

    const nameInput = page.locator('.mypage-edit-input').first();
    await nameInput.clear();
    await page.locator('.mypage-save-btn').click();

    await expect(page.locator('.mypage-edit-error')).toBeVisible();
    await expect(page.locator('.mypage-edit-error')).toContainText('이름');
  });

  test('취소 버튼 → 폼 닫힘, 이름 미변경', async ({ page }) => {
    const originalName = await page.locator('.mypage-profile-name').textContent();

    await page.locator('.mypage-edit-btn').click();
    await page.locator('.mypage-edit-input').first().fill('임시이름');
    await page.locator('.mypage-cancel-btn').click();

    await expect(page.locator('.mypage-edit-form')).not.toBeVisible();
    await expect(page.locator('.mypage-profile-name')).toContainText(originalName.replace('님', ''));
  });

  // ── 비밀번호 변경 ────────────────────────────────────
  test('비밀번호 변경 성공 → 새 비밀번호로 로그인 가능', async ({ page }) => {
    await page.locator('.mypage-edit-btn').click();

    const inputs = page.locator('.mypage-edit-input');
    await inputs.nth(1).fill(TEST_USER.password);    // 현재 비밀번호
    await inputs.nth(2).fill('newpass123');           // 새 비밀번호
    await inputs.nth(3).fill('newpass123');           // 확인
    await page.locator('.mypage-save-btn').click();
    await page.waitForTimeout(300);

    // 로그아웃 후 새 비밀번호로 로그인
    await page.locator('.navbar-auth .btn-outline').click();
    await page.goto('/login', { waitUntil: 'networkidle' });
    await page.locator('input[type="email"]').fill(TEST_USER.email);
    await page.locator('input[type="password"]').fill('newpass123');
    await page.locator('button[type="submit"]').click();
    await expect(page).toHaveURL('/');

    // 원복: 비밀번호를 원래대로
    await page.locator('.nav-link', { hasText: '마이페이지' }).click();
    await page.locator('.mypage-edit-btn').click();
    const inputs2 = page.locator('.mypage-edit-input');
    await inputs2.nth(1).fill('newpass123');
    await inputs2.nth(2).fill(TEST_USER.password);
    await inputs2.nth(3).fill(TEST_USER.password);
    await page.locator('.mypage-save-btn').click();
  });

  test('현재 비밀번호 틀림 → 에러 메시지', async ({ page }) => {
    await page.locator('.mypage-edit-btn').click();

    const inputs = page.locator('.mypage-edit-input');
    await inputs.nth(1).fill('wrongpassword');
    await inputs.nth(2).fill('newpass');
    await inputs.nth(3).fill('newpass');
    await page.locator('.mypage-save-btn').click();

    await expect(page.locator('.mypage-edit-error')).toContainText('현재 비밀번호');
  });

  test('새 비밀번호 불일치 → 에러 메시지', async ({ page }) => {
    await page.locator('.mypage-edit-btn').click();

    const inputs = page.locator('.mypage-edit-input');
    await inputs.nth(1).fill(TEST_USER.password);
    await inputs.nth(2).fill('newpass1');
    await inputs.nth(3).fill('newpass2');   // 불일치
    await page.locator('.mypage-save-btn').click();

    await expect(page.locator('.mypage-edit-error')).toContainText('일치하지 않습니다');
  });

  test('새 비밀번호 3자 이하 → 에러 메시지', async ({ page }) => {
    await page.locator('.mypage-edit-btn').click();

    const inputs = page.locator('.mypage-edit-input');
    await inputs.nth(1).fill(TEST_USER.password);
    await inputs.nth(2).fill('ab');
    await inputs.nth(3).fill('ab');
    await page.locator('.mypage-save-btn').click();

    await expect(page.locator('.mypage-edit-error')).toContainText('4자');
  });

  test('비밀번호 필드 비워두고 저장 → 비밀번호 변경 없이 이름만 변경', async ({ page }) => {
    await page.locator('.mypage-edit-btn').click();

    // 이름만 변경, 비밀번호 필드는 빈 상태
    const nameInput = page.locator('.mypage-edit-input').first();
    await nameInput.clear();
    await nameInput.fill('비밀번호안바꿈');
    await page.locator('.mypage-save-btn').click();
    await page.waitForTimeout(300);

    await expect(page.locator('.mypage-profile-name')).toContainText('비밀번호안바꿈');

    // 기존 비밀번호로 여전히 로그인 가능해야 함
    await page.locator('.navbar-auth .btn-outline').click();
    await page.goto('/login', { waitUntil: 'networkidle' });
    await page.locator('input[type="email"]').fill(TEST_USER.email);
    await page.locator('input[type="password"]').fill(TEST_USER.password);
    await page.locator('button[type="submit"]').click();
    await expect(page).toHaveURL('/');

    // 이름 원복
    await page.locator('.nav-link', { hasText: '마이페이지' }).click();
    await page.locator('.mypage-edit-btn').click();
    const ni = page.locator('.mypage-edit-input').first();
    await ni.clear();
    await ni.fill(TEST_USER.name);
    await page.locator('.mypage-save-btn').click();
  });

});
