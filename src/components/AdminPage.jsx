import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, Navigate } from 'react-router-dom';
import { addProduct, updateProduct, deleteProduct } from '../store';

const EMPTY_FORM = { title: '', price: '', calorie: '', content: '', imgUrl: '' };

function AdminPage() {
  const { isLoggedIn, currentUser } = useSelector((state) => state.user);
  const products = useSelector((state) => state.products);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [form, setForm] = useState(EMPTY_FORM);
  const [editId, setEditId] = useState(null);   // null = 추가 모드
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');

  // 관리자 아닌 경우 홈으로
  if (!isLoggedIn || currentUser?.role !== 'admin') return <Navigate to="/" />;

  const openAdd = () => {
    setForm(EMPTY_FORM);
    setEditId(null);
    setError('');
    setShowForm(true);
  };

  const openEdit = (product) => {
    setForm({
      title: product.title,
      price: String(product.price),
      calorie: String(product.calorie ?? ''),
      content: product.content,
      imgUrl: product.imgUrl,
    });
    setEditId(product.id);
    setError('');
    setShowForm(true);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditId(null);
    setError('');
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!form.title.trim()) { setError('상품명을 입력해주세요.'); return; }
    if (!form.price || isNaN(Number(form.price)) || Number(form.price) <= 0) {
      setError('올바른 가격을 입력해주세요.'); return;
    }
    if (!form.content.trim()) { setError('상품 설명을 입력해주세요.'); return; }

    const payload = {
      title: form.title.trim(),
      price: Number(form.price),
      calorie: form.calorie ? Number(form.calorie) : null,
      content: form.content.trim(),
      imgUrl: form.imgUrl.trim() || 'img/fruit1.jpg',
    };

    if (editId !== null) {
      dispatch(updateProduct({ ...payload, id: editId }));
    } else {
      dispatch(addProduct(payload));
    }

    setShowForm(false);
    setEditId(null);
    setForm(EMPTY_FORM);
  };

  const handleDelete = (id, title) => {
    if (window.confirm(`"${title}" 상품을 삭제하시겠습니까?`)) {
      dispatch(deleteProduct(id));
    }
  };

  return (
    <div className="admin-wrap">

      {/* 헤더 */}
      <div className="admin-header">
        <h2 className="admin-title">🍎 관리자 — 상품 관리</h2>
        <button className="admin-home-btn" onClick={() => navigate('/')}>홈으로 돌아가기</button>
      </div>

      {/* 액션 바 */}
      <div className="admin-action-bar">
        <span className="admin-count">총 {products.length}개 상품</span>
        {!showForm && (
          <button className="admin-add-btn" onClick={openAdd}>+ 상품 추가</button>
        )}
      </div>

      {/* 추가/수정 폼 */}
      {showForm && (
        <div className="admin-form-card">
          <h3 className="admin-form-title">{editId !== null ? '상품 수정' : '새 상품 추가'}</h3>
          {error && <div className="admin-form-error">{error}</div>}
          <form onSubmit={handleSubmit} className="admin-form">
            <div className="admin-form-grid">
              <div className="admin-field">
                <label className="admin-label">상품명 *</label>
                <input name="title" className="admin-input" value={form.title} onChange={handleChange} placeholder="예: 한라봉" />
              </div>
              <div className="admin-field">
                <label className="admin-label">가격 (원) *</label>
                <input name="price" type="number" className="admin-input" value={form.price} onChange={handleChange} placeholder="예: 15000" min="1" />
              </div>
              <div className="admin-field">
                <label className="admin-label">칼로리 (kcal)</label>
                <input name="calorie" type="number" className="admin-input" value={form.calorie} onChange={handleChange} placeholder="예: 45" min="0" />
              </div>
              <div className="admin-field">
                <label className="admin-label">이미지 경로</label>
                <input name="imgUrl" className="admin-input" value={form.imgUrl} onChange={handleChange} placeholder="img/fruit1.jpg" />
              </div>
            </div>
            <div className="admin-field">
              <label className="admin-label">상품 설명 *</label>
              <textarea name="content" className="admin-textarea" value={form.content} onChange={handleChange} placeholder="상품 설명을 입력하세요" rows={2} />
            </div>
            <div className="admin-form-actions">
              <button type="button" className="admin-cancel-btn" onClick={handleCancel}>취소</button>
              <button type="submit" className="admin-save-btn">{editId !== null ? '수정 저장' : '상품 등록'}</button>
            </div>
          </form>
        </div>
      )}

      {/* 상품 테이블 */}
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>상품명</th>
              <th>가격</th>
              <th>칼로리</th>
              <th>설명</th>
              <th>액션</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td className="admin-td-id">{p.id}</td>
                <td className="admin-td-name">{p.title}</td>
                <td className="admin-td-price">{p.price.toLocaleString()}원</td>
                <td className="admin-td-cal">{p.calorie ? p.calorie + 'kcal' : '—'}</td>
                <td className="admin-td-desc">{p.content}</td>
                <td className="admin-td-actions">
                  <button className="admin-edit-btn" onClick={() => openEdit(p)}>수정</button>
                  <button className="admin-delete-btn" onClick={() => handleDelete(p.id, p.title)}>삭제</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

    </div>
  );
}

export default AdminPage;
