import { useState } from 'react';

const CATEGORIES = ['전체', '배송문의', '상품문의', '칭찬해요', '기타'];

const CATEGORY_STYLE = {
  '배송문의': { bg: '#eff6ff', color: '#1d4ed8' },
  '상품문의': { bg: '#f0fdf4', color: '#15803d' },
  '칭찬해요': { bg: '#fef9c3', color: '#854d0e' },
  '기타':     { bg: '#f3f4f6', color: '#4b5563' },
};

const INIT_POSTS = [
  { no: '1', category: '배송문의', title: '사과는 언제 배송이 되나요?',    content: '어제부터 기다렸는데 아직 배송이 안됐어요. 주문번호 확인 부탁드립니다.', viewCount: 12, date: '2025-05-10' },
  { no: '2', category: '상품문의', title: '수박 크기가 생각보다 작아요',    content: '수박이 맛있고 달았습니다. 하지만 사진과 비교해서 크기가 많이 작았어요. 다음에는 더 큰 걸로 주세요!', viewCount: 8, date: '2025-05-11' },
  { no: '3', category: '상품문의', title: '오렌지 당도가 기대 이하예요',    content: '당도가 11brix 이상이라 하셨는데 그것보단 낮은 것 같아요. 개선 부탁드립니다.', viewCount: 5, date: '2025-05-12' },
  { no: '4', category: '칭찬해요', title: '딸기가 너무 맛있어요 🍓',       content: '이번에 처음 주문했는데 딸기가 정말 싱싱하고 달아요! 포장도 꼼꼼하게 잘 해주셔서 감사합니다.', viewCount: 21, date: '2025-05-13' },
];

function Board() {
  const [posts, setPosts]         = useState(INIT_POSTS);
  const [view, setView]           = useState('list');
  const [current, setCurrent]     = useState(null);
  const [catFilter, setCatFilter] = useState('전체');
  const [search, setSearch]       = useState('');
  const [form, setForm]           = useState({ title: '', content: '', category: '기타' });
  const [editNo, setEditNo]       = useState(null);
  const [error, setError]         = useState('');

  const today = new Date().toISOString().slice(0, 10);

  const filtered = posts
    .filter(p => catFilter === '전체' || p.category === catFilter)
    .filter(p => p.title.includes(search) || p.content.includes(search))
    .slice()
    .reverse();

  const openRead = (no) => {
    setPosts(prev => prev.map(p => p.no === no ? { ...p, viewCount: p.viewCount + 1 } : p));
    setCurrent(posts.find(p => p.no === no));
    setView('read');
  };

  const openWrite = () => {
    setForm({ title: '', content: '', category: '기타' });
    setEditNo(null);
    setError('');
    setView('write');
  };

  const openEdit = (post) => {
    setForm({ title: post.title, content: post.content, category: post.category });
    setEditNo(post.no);
    setError('');
    setView('write');
  };

  const handleSave = () => {
    if (!form.title.trim() || !form.content.trim()) {
      setError('제목과 내용을 모두 입력해주세요.');
      return;
    }
    if (editNo) {
      setPosts(prev => prev.map(p => p.no === editNo ? { ...p, ...form } : p));
    } else {
      setPosts(prev => [...prev, {
        no: (Date.now()).toString(),
        ...form,
        viewCount: 0,
        date: today,
      }]);
    }
    setView('list');
  };

  const handleDelete = (no) => {
    if (!window.confirm('이 게시물을 삭제하시겠습니까?')) return;
    setPosts(prev => prev.filter(p => p.no !== no));
    setView('list');
  };

  return (
    <div className="board-wrap">

      {/* ── 목록 ── */}
      {view === 'list' && (
        <>
          {/* 헤더 */}
          <div className="board-header">
            <div>
              <h2 className="board-title">💬 고객 게시판</h2>
              <p className="board-subtitle">배송·상품 문의, 소중한 칭찬을 남겨주세요</p>
            </div>
            <button className="board-write-btn" onClick={openWrite}>✏️ 글쓰기</button>
          </div>

          {/* 검색 + 카테고리 */}
          <div className="board-toolbar">
            <div className="board-cats">
              {CATEGORIES.map(c => (
                <button
                  key={c}
                  className={`board-cat-btn${catFilter === c ? ' active' : ''}`}
                  onClick={() => setCatFilter(c)}
                >{c}</button>
              ))}
            </div>
            <div className="board-search-wrap">
              <span className="board-search-icon">🔍</span>
              <input
                className="board-search"
                placeholder="검색..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
              {search && <button className="board-search-clear" onClick={() => setSearch('')}>✕</button>}
            </div>
          </div>

          {/* 게시물 카드 */}
          {filtered.length === 0 ? (
            <div className="board-empty">
              <div className="board-empty-icon">📭</div>
              <p>게시물이 없습니다.</p>
            </div>
          ) : (
            <div className="board-list">
              {filtered.map(post => (
                <div className="board-card" key={post.no} onClick={() => openRead(post.no)}>
                  <div className="board-card-top">
                    <span
                      className="board-cat-badge"
                      style={CATEGORY_STYLE[post.category] ?? CATEGORY_STYLE['기타']}
                    >{post.category}</span>
                    <span className="board-card-date">{post.date}</span>
                  </div>
                  <h3 className="board-card-title">{post.title}</h3>
                  <p className="board-card-excerpt">{post.content}</p>
                  <div className="board-card-footer">
                    <span className="board-card-views">👁 {post.viewCount}</span>
                    <span className="board-card-more">읽기 →</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* ── 읽기 ── */}
      {view === 'read' && current && (
        <div className="board-read">
          <button className="board-back-btn" onClick={() => setView('list')}>← 목록으로</button>
          <div className="board-read-card">
            <div className="board-read-top">
              <span
                className="board-cat-badge"
                style={CATEGORY_STYLE[current.category] ?? CATEGORY_STYLE['기타']}
              >{current.category}</span>
              <span className="board-card-date">{current.date}</span>
            </div>
            <h2 className="board-read-title">{current.title}</h2>
            <div className="board-read-meta">
              <span>👁 조회 {posts.find(p => p.no === current.no)?.viewCount ?? current.viewCount}</span>
            </div>
            <div className="board-read-divider" />
            <p className="board-read-content">{current.content}</p>
            <div className="board-read-actions">
              <button className="board-edit-btn" onClick={() => openEdit(current)}>✏️ 수정</button>
              <button className="board-delete-btn" onClick={() => handleDelete(current.no)}>🗑 삭제</button>
            </div>
          </div>
        </div>
      )}

      {/* ── 작성 / 수정 ── */}
      {view === 'write' && (
        <div className="board-form-wrap">
          <button className="board-back-btn" onClick={() => setView('list')}>← 목록으로</button>
          <div className="board-form-card">
            <h2 className="board-form-title">{editNo ? '✏️ 게시물 수정' : '✏️ 새 글 작성'}</h2>

            {error && <div className="board-form-error">{error}</div>}

            <div className="board-form-field">
              <label className="board-form-label">카테고리</label>
              <div className="board-form-cats">
                {CATEGORIES.filter(c => c !== '전체').map(c => (
                  <button
                    type="button"
                    key={c}
                    className={`board-form-cat-btn${form.category === c ? ' active' : ''}`}
                    onClick={() => setForm(f => ({ ...f, category: c }))}
                  >{c}</button>
                ))}
              </div>
            </div>

            <div className="board-form-field">
              <label className="board-form-label">제목 <span className="required">*</span></label>
              <input
                className="board-form-input"
                placeholder="제목을 입력하세요"
                value={form.title}
                onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              />
            </div>

            <div className="board-form-field">
              <label className="board-form-label">내용 <span className="required">*</span></label>
              <textarea
                className="board-form-textarea"
                placeholder="내용을 입력하세요"
                rows={6}
                value={form.content}
                onChange={e => setForm(f => ({ ...f, content: e.target.value }))}
              />
              <span className="board-form-count">{form.content.length}자</span>
            </div>

            <div className="board-form-actions">
              <button className="board-form-cancel" onClick={() => setView('list')}>취소</button>
              <button className="board-form-submit" onClick={handleSave}>
                {editNo ? '수정 완료' : '등록하기'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Board;
