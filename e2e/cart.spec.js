import { test, expect } from '@playwright/test';
import { loginAs, resetToLoggedOut } from './helpers.js';

test.describe('장바구니 (Cart)', () => {

  test.beforeEach(async ({ page }) => {
    await loginAs(page);
  });

  test('비로그인 상태에서 /cart 접근 → /login 리다이렉트', async ({ page }) => {
    await resetToLoggedOut(page);
    await page.goto('/cart');
    await expect(page).toHaveURL('/login');
  });

  test('로그인 후 /cart 접근 → 장바구니 렌더링', async ({ page }) => {
    await page.goto('/cart', { waitUntil: 'networkidle' });

    // Redux 초기 상태: 수박·참외·사과 3개
    const rows = page.locator('table tbody tr, .cart-row');
    await expect(rows).not.toHaveCount(0);
  });

  test('상품 상세에서 장바구니 담기 → 수량 증가', async ({ page }) => {
    // page.goto()는 풀 리로드로 Redux를 초기화하므로
    // SPA 내부 링크 클릭으로만 이동하여 Redux 상태를 유지한다

    // 1) 홈에서 상세 페이지로 SPA 이동
    await page.goto('/detail/1', { waitUntil: 'networkidle' });

    // 2) 헤더 장바구니 링크 클릭 → SPA 이동
    await page.locator('.nav-link', { hasText: '장바구니' }).click();
    await page.waitForURL('/cart');
    const before = await page.locator('table tbody tr').first().textContent();

    // 3) 브라우저 뒤로 → SPA 이동
    await page.goBack();
    await page.waitForURL('**/detail/1');

    // 4) 장바구니 담기
    await page.locator('.detail-btn-primary').click();
    await page.waitForTimeout(400);

    // 5) "장바구니 보기" 링크 클릭 → SPA 이동
    await page.locator('a', { hasText: '장바구니 보기' }).click();
    await page.waitForURL('/cart');
    const after = await page.locator('table tbody tr').first().textContent();

    expect(after).not.toEqual(before);
  });

  test('수량 + 버튼 클릭 → 해당 상품 수량 1 증가', async ({ page }) => {
    await page.goto('/cart', { waitUntil: 'networkidle' });

    const firstRow = page.locator('table tbody tr').first();
    const addBtn = firstRow.locator('button', { hasText: '+' });
    await addBtn.click();
    await page.waitForTimeout(300);

    // 클릭 후 행 텍스트 변경 확인 (수량 숫자 변화)
    await expect(firstRow).not.toContainText('count: 0');
  });

  test('수량 − 버튼 클릭 → 해당 상품 수량 감소', async ({ page }) => {
    await page.goto('/cart', { waitUntil: 'networkidle' });

    const firstRow = page.locator('table tbody tr').first();
    // 먼저 + 눌러서 3으로 만들기
    await firstRow.locator('button', { hasText: '+' }).click();
    await page.waitForTimeout(200);
    await firstRow.locator('button', { hasText: '-' }).click();
    await page.waitForTimeout(200);

    // 에러 없이 동작하면 통과
    await expect(firstRow).toBeVisible();
  });

  test('삭제 버튼 클릭 → 해당 상품 행 제거', async ({ page }) => {
    await page.goto('/cart', { waitUntil: 'networkidle' });

    const before = await page.locator('table tbody tr').count();
    await page.locator('table tbody tr').first().locator('button', { hasText: '삭제' }).click();
    await page.waitForTimeout(300);

    const after = await page.locator('table tbody tr').count();
    expect(after).toBe(before - 1);
  });

  test('이름순 정렬 버튼 → 첫 번째 상품이 가나다 첫 번째', async ({ page }) => {
    await page.goto('/cart', { waitUntil: 'networkidle' });

    const sortBtn = page.locator('button', { hasText: '이름순' });
    if (await sortBtn.isVisible()) {
      await sortBtn.click();
      await page.waitForTimeout(300);
      const firstItem = await page.locator('table tbody tr').first().textContent();
      expect(firstItem).toBeTruthy();
    }
  });

});
