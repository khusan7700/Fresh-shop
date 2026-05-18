import { test, expect } from '@playwright/test';
import { TEST_USER, resetToLoggedOut, loginAs } from './helpers.js';

test.describe('인증 (Auth)', () => {

  test.beforeEach(async ({ page }) => {
    await resetToLoggedOut(page);
  });

  // ── 로그인 ──────────────────────────────────────────
  test('유효한 계정으로 로그인 → 홈 이동 + 헤더 이름 표시', async ({ page }) => {
    await page.goto('/login', { waitUntil: 'networkidle' });
    await page.locator('input[type="email"]').fill(TEST_USER.email);
    await page.locator('input[type="password"]').fill(TEST_USER.password);
    await page.locator('button[type="submit"]').click();

    await expect(page).toHaveURL('/');
    await expect(page.locator('.navbar-username')).toContainText(TEST_USER.name);
  });

  test('잘못된 비밀번호로 로그인 → 에러 메시지 표시', async ({ page }) => {
    await page.goto('/login', { waitUntil: 'networkidle' });
    await page.locator('input[type="email"]').fill(TEST_USER.email);
    await page.locator('input[type="password"]').fill('wrongpassword');
    await page.locator('button[type="submit"]').click();

    await expect(page.locator('.login-error')).toBeVisible();
    await expect(page.locator('.login-error')).toContainText('올바르지 않습니다');
  });

  test('빈 폼 제출 → 에러 메시지 표시', async ({ page }) => {
    await page.goto('/login', { waitUntil: 'networkidle' });
    await page.locator('button[type="submit"]').click();

    await expect(page.locator('.login-error')).toBeVisible();
  });

  test('이미 로그인 상태에서 /login 접근 → 홈으로 리다이렉트', async ({ page }) => {
    await loginAs(page);
    await page.goto('/login');

    await expect(page).toHaveURL('/');
  });

  // ── 회원가입 ────────────────────────────────────────
  test('신규 계정 회원가입 → 로그인 페이지 이동', async ({ page }) => {
    await page.goto('/signup', { waitUntil: 'networkidle' });

    await page.locator('.form-input').nth(0).fill('신규회원');
    await page.locator('.form-input').nth(1).fill('new@fruit.com');
    await page.locator('.form-input').nth(2).fill('1234');
    await page.locator('.form-input').nth(3).fill('1234');

    page.once('dialog', (dialog) => dialog.accept());
    await page.locator('button[type="submit"]').click();

    await expect(page).toHaveURL('/login');
  });

  test('이미 존재하는 이메일로 회원가입 → 에러 메시지', async ({ page }) => {
    await page.goto('/signup', { waitUntil: 'networkidle' });

    await page.locator('.form-input').nth(0).fill('중복테스트');
    await page.locator('.form-input').nth(1).fill(TEST_USER.email); // 중복 이메일
    await page.locator('.form-input').nth(2).fill('1234');
    await page.locator('.form-input').nth(3).fill('1234');
    await page.locator('button[type="submit"]').click();

    await expect(page.locator('.login-error')).toContainText('이미 사용 중인');
  });

  test('비밀번호 불일치 회원가입 → 에러 메시지', async ({ page }) => {
    await page.goto('/signup', { waitUntil: 'networkidle' });

    await page.locator('.form-input').nth(0).fill('테스트');
    await page.locator('.form-input').nth(1).fill('mismatch@fruit.com');
    await page.locator('.form-input').nth(2).fill('1234');
    await page.locator('.form-input').nth(3).fill('9999');
    await page.locator('button[type="submit"]').click();

    await expect(page.locator('.login-error')).toContainText('일치하지 않습니다');
  });

  // ── 로그아웃 ────────────────────────────────────────
  test('로그아웃 → 로그인 링크 노출 + 보호 라우트 차단', async ({ page }) => {
    await loginAs(page);

    await page.locator('.navbar-auth .btn-outline').click();

    await expect(page.locator('.nav-link', { hasText: '로그인' })).toBeVisible();
    await expect(page.locator('.navbar-username')).not.toBeVisible();

    // 로그아웃 후 /cart → /login 리다이렉트
    await page.goto('/cart');
    await expect(page).toHaveURL('/login');
  });

  // ── 전체 흐름 ───────────────────────────────────────
  test('회원가입 → 로그인 → 로그아웃 전체 흐름', async ({ page }) => {
    const newEmail = 'flow@fruit.com';

    // 1. 회원가입
    await page.goto('/signup', { waitUntil: 'networkidle' });
    await page.locator('.form-input').nth(0).fill('플로우테스트');
    await page.locator('.form-input').nth(1).fill(newEmail);
    await page.locator('.form-input').nth(2).fill('1234');
    await page.locator('.form-input').nth(3).fill('1234');
    page.once('dialog', (dialog) => dialog.accept());
    await page.locator('button[type="submit"]').click();
    await expect(page).toHaveURL('/login');

    // 2. 로그인
    await page.locator('input[type="email"]').fill(newEmail);
    await page.locator('input[type="password"]').fill('1234');
    await page.locator('button[type="submit"]').click();
    await expect(page).toHaveURL('/');
    await expect(page.locator('.navbar-username')).toContainText('플로우테스트');

    // 3. 로그아웃
    await page.locator('.navbar-auth .btn-outline').click();
    await expect(page.locator('.nav-link', { hasText: '로그인' })).toBeVisible();
  });

});
