import { test, expect } from '@playwright/test';
import { ADMIN_USER, TEST_USER, resetToLoggedOut, loginAs } from './helpers.js';

// 관리자로 로그인 후 홈에 위치
async function loginAsAdmin(page) {
  await loginAs(page, ADMIN_USER.email, ADMIN_USER.password);
}

// 상품 등록 페이지로 SPA 이동 (Redux 유지)
async function goToProductAdd(page) {
  await page.locator('.nav-link-admin').click();
  await page.waitForURL('/product-add');
}

// 폼 채우기 헬퍼
async function fillProductForm(page, { title, price, calorie = '', content, imgUrl = '' }) {
  await page.locator('input[name="title"]').fill(title);
  await page.locator('input[name="price"]').fill(String(price));
  if (calorie) await page.locator('input[name="calorie"]').fill(String(calorie));
  await page.locator('textarea[name="content"]').fill(content);
  if (imgUrl) await page.locator('input[name="imgUrl"]').fill(imgUrl);
}

// ──────────────────────────────────────────────────────────────
test.describe('상품 등록 — 접근 보호', () => {

  test('비로그인 상태에서 /product-add 접근 → 홈으로 리다이렉트', async ({ page }) => {
    await resetToLoggedOut(page);
    await page.goto('/product-add');
    await expect(page).toHaveURL('/');
  });

  test('일반 회원이 /product-add 접근 → 홈으로 리다이렉트', async ({ page }) => {
    await loginAs(page, TEST_USER.email, TEST_USER.password);
    await page.goto('/product-add');
    await expect(page).toHaveURL('/');
  });

  test('관리자 로그인 후 /product-add 접근 → 페이지 정상 렌더링', async ({ page }) => {
    await loginAsAdmin(page);
    await page.goto('/product-add', { waitUntil: 'networkidle' });
    await expect(page.locator('.product-add-title')).toContainText('상품 등록');
  });

});

// ──────────────────────────────────────────────────────────────
test.describe('상품 등록 — 네비게이션', () => {

  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page);
  });

  test('일반 회원에게는 "상품 등록" 링크가 보이지 않는다', async ({ page }) => {
    await loginAs(page, TEST_USER.email, TEST_USER.password);
    await expect(page.locator('.nav-link-admin')).not.toBeVisible();
  });

  test('관리자 로그인 시 헤더에 "+ 상품 등록" 링크 노출', async ({ page }) => {
    await expect(page.locator('.nav-link-admin')).toBeVisible();
    await expect(page.locator('.nav-link-admin')).toContainText('상품 등록');
  });

  test('"+ 상품 등록" 링크 클릭 → /product-add 이동', async ({ page }) => {
    await goToProductAdd(page);
    await expect(page).toHaveURL('/product-add');
    await expect(page.locator('.product-add-title')).toBeVisible();
  });

  test('뒤로 버튼 클릭 → 이전 페이지로 이동', async ({ page }) => {
    await goToProductAdd(page);
    await page.locator('.product-add-back').click();
    await expect(page).toHaveURL('/');
  });

  test('취소 버튼 클릭 → 홈으로 이동', async ({ page }) => {
    await goToProductAdd(page);
    await page.locator('.product-add-cancel').click();
    await expect(page).toHaveURL('/');
  });

});

// ──────────────────────────────────────────────────────────────
test.describe('상품 등록 — 폼 유효성 검사', () => {

  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page);
    await goToProductAdd(page);
  });

  test('빈 폼 제출 → 상품명 에러', async ({ page }) => {
    await page.locator('.product-add-submit').click();
    await expect(page.locator('.product-add-error')).toContainText('상품명');
  });

  test('상품명만 입력 후 제출 → 가격 에러', async ({ page }) => {
    await page.locator('input[name="title"]').fill('테스트 상품');
    await page.locator('.product-add-submit').click();
    await expect(page.locator('.product-add-error')).toContainText('가격');
  });

  test('가격에 0 입력 → 가격 에러', async ({ page }) => {
    await page.locator('input[name="title"]').fill('테스트 상품');
    await page.locator('input[name="price"]').fill('0');
    await page.locator('.product-add-submit').click();
    await expect(page.locator('.product-add-error')).toContainText('가격');
  });

  test('상품명·가격 입력 후 설명 없이 제출 → 설명 에러', async ({ page }) => {
    await page.locator('input[name="title"]').fill('테스트 상품');
    await page.locator('input[name="price"]').fill('10000');
    await page.locator('.product-add-submit').click();
    await expect(page.locator('.product-add-error')).toContainText('설명');
  });

});

// ──────────────────────────────────────────────────────────────
test.describe('상품 등록 — 미리보기', () => {

  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page);
    await goToProductAdd(page);
  });

  test('상품명 입력 전에는 미리보기가 없다', async ({ page }) => {
    await expect(page.locator('.product-add-preview')).not.toBeVisible();
  });

  test('상품명 입력 시 미리보기 영역 노출', async ({ page }) => {
    await page.locator('input[name="title"]').fill('한라봉');
    await expect(page.locator('.product-add-preview')).toBeVisible();
    await expect(page.locator('.product-add-preview-name')).toContainText('한라봉');
  });

  test('가격 입력 시 미리보기에 가격 반영', async ({ page }) => {
    await page.locator('input[name="title"]').fill('한라봉');
    await page.locator('input[name="price"]').fill('18000');
    await expect(page.locator('.product-add-preview-price')).toContainText('18,000원');
  });

  test('칼로리 입력 시 미리보기에 칼로리 반영', async ({ page }) => {
    await page.locator('input[name="title"]').fill('한라봉');
    await page.locator('input[name="calorie"]').fill('45');
    await expect(page.locator('.product-add-preview-cal')).toContainText('45kcal');
  });

});

// ──────────────────────────────────────────────────────────────
test.describe('상품 등록 — 등록 성공 및 홈 반영', () => {

  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page);
  });

  test('필수 항목 입력 후 등록 → 성공 메시지 표시', async ({ page }) => {
    await goToProductAdd(page);
    await fillProductForm(page, {
      title: '테스트 망고',
      price: 22000,
      content: '달콤한 제주 애플망고 1박스',
    });
    await page.locator('.product-add-submit').click();

    await expect(page.locator('.product-add-success')).toBeVisible();
    await expect(page.locator('.product-add-success')).toContainText('테스트 망고');
  });

  test('성공 후 "홈에서 확인" 클릭 → 홈으로 이동', async ({ page }) => {
    await goToProductAdd(page);
    await fillProductForm(page, {
      title: '테스트 키위',
      price: 9800,
      content: '뉴질랜드 골드키위 12입',
    });
    await page.locator('.product-add-submit').click();
    await expect(page.locator('.product-add-success')).toBeVisible();

    await page.locator('.product-add-success-btn-home').click();
    await expect(page).toHaveURL('/');
  });

  test('성공 후 "상품 추가 계속" 클릭 → 폼 초기화 후 재입력 가능', async ({ page }) => {
    await goToProductAdd(page);
    await fillProductForm(page, {
      title: '재입력 테스트',
      price: 5000,
      content: '추가 테스트용 상품',
    });
    await page.locator('.product-add-submit').click();
    await expect(page.locator('.product-add-success')).toBeVisible();

    await page.locator('.product-add-success-btn-more').click();
    await expect(page.locator('.product-add-success')).not.toBeVisible();
    await expect(page.locator('.product-add-form')).toBeVisible();
    await expect(page.locator('input[name="title"]')).toHaveValue('');
  });

  test('등록한 상품이 홈 화면 상품 목록에 표시된다', async ({ page }) => {
    // SPA 내에서 상품 등록 후 홈으로 이동 (Redux 상태 유지)
    await goToProductAdd(page);
    await fillProductForm(page, {
      title: '홈반영테스트상품',
      price: 15000,
      content: '홈에 반영되는지 확인용',
    });
    await page.locator('.product-add-submit').click();
    await expect(page.locator('.product-add-success')).toBeVisible();

    // 홈으로 SPA 이동
    await page.locator('.product-add-success-btn-home').click();
    await expect(page).toHaveURL('/');

    // 상품 카드에서 확인
    await expect(page.locator('.product-card')
      .filter({ hasText: '홈반영테스트상품' })).toBeVisible();
  });

  test('칼로리·이미지 경로 포함 전체 항목 등록', async ({ page }) => {
    await goToProductAdd(page);
    await fillProductForm(page, {
      title: '프리미엄 딸기',
      price: 24000,
      calorie: 33,
      content: '설향 딸기 2kg 특선',
      imgUrl: 'img/fruit5.jpg',
    });
    await page.locator('.product-add-submit').click();

    await expect(page.locator('.product-add-success')).toContainText('프리미엄 딸기');
  });

  test('연속으로 2개 상품 등록 → 홈에 모두 표시', async ({ page }) => {
    // 첫 번째 상품
    await goToProductAdd(page);
    await fillProductForm(page, { title: '연속등록A', price: 5000, content: '첫 번째 상품' });
    await page.locator('.product-add-submit').click();
    await page.locator('.product-add-success-btn-more').click();

    // 두 번째 상품
    await fillProductForm(page, { title: '연속등록B', price: 7000, content: '두 번째 상품' });
    await page.locator('.product-add-submit').click();
    await page.locator('.product-add-success-btn-home').click();

    await expect(page).toHaveURL('/');
    await expect(page.locator('.product-card').filter({ hasText: '연속등록A' })).toBeVisible();
    await expect(page.locator('.product-card').filter({ hasText: '연속등록B' })).toBeVisible();
  });

});
