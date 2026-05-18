const mockUsers = [
  { id: 1, name: '홍길동', email: 'test@fruit.com', password: '1234' },
  { id: 2, name: '김과일', email: 'fruit@fruit.com', password: '1234' },
  { id: 3, name: '관리자', email: 'admin@abc.com', password: 'admin1234', role: 'admin' },
];

export function initMockUsers() {
  const existing = JSON.parse(localStorage.getItem('users') || 'null');
  if (!existing) {
    localStorage.setItem('users', JSON.stringify(mockUsers));
    return;
  }
  // admin 계정이 없거나 role 이 빠진 경우 강제 반영
  const adminIdx = existing.findIndex((u) => u.email === 'admin@abc.com');
  if (adminIdx === -1) {
    existing.push({ id: 3, name: '관리자', email: 'admin@abc.com', password: 'admin1234', role: 'admin' });
  } else if (existing[adminIdx].role !== 'admin') {
    existing[adminIdx].role = 'admin';
  }
  localStorage.setItem('users', JSON.stringify(existing));
}

export default mockUsers;
