// 공통 상수
export const TEST_USER = {
  email: 'test@fruit.com',
  password: '1234',
  name: '홍길동',
};

export const ADMIN_USER = {
  email: 'admin@abc.com',
  password: 'admin1234',
  name: '관리자',
};

// Mock users 초기 데이터 — localStorage에 직접 주입
export const MOCK_USERS = [
  { id: 1, name: '홍길동', email: 'test@fruit.com', password: '1234' },
  { id: 2, name: '김과일', email: 'fruit@fruit.com', password: '1234' },
  { id: 3, name: '관리자', email: 'admin@abc.com', password: 'admin1234', role: 'admin' },
];

/**
 * 로그아웃 상태로 초기화
 * - loggedInUser 제거, users 목 데이터 주입, wishlist 초기화
 */
export async function resetToLoggedOut(page) {
  await page.goto('/');
  await page.evaluate((users) => {
    localStorage.removeItem('loggedInUser');
    localStorage.setItem('users', JSON.stringify(users));
    localStorage.removeItem('wishlist');
  }, MOCK_USERS);
  await page.reload({ waitUntil: 'networkidle' });
}

/**
 * 지정 계정으로 로그인 후 홈으로 이동
 */
export async function loginAs(page, email = TEST_USER.email, password = TEST_USER.password) {
  await resetToLoggedOut(page);
  await page.goto('/login', { waitUntil: 'networkidle' });
  await page.locator('input[type="email"]').fill(email);
  await page.locator('input[type="password"]').fill(password);
  await page.locator('button[type="submit"]').click();
  await page.waitForURL('/', { timeout: 8000 });
}
