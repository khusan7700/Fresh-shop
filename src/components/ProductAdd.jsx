import { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, Navigate } from 'react-router-dom';
import { addProduct } from '../store';

const EMPTY = { title: '', price: '', calorie: '', content: '', imgUrl: '' };

function ProductAdd() {
  const { isLoggedIn, currentUser } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [imgPreview, setImgPreview] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!success) return;
    const timer = setTimeout(() => navigate('/'), 1500);
    return () => clearTimeout(timer);
  }, [success, navigate]);

  if (!isLoggedIn || currentUser?.role !== 'admin') return <Navigate to="/" />;

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('이미지 파일만 업로드할 수 있습니다.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('파일 크기는 5MB 이하여야 합니다.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target.result;
      setImgPreview(dataUrl);
      setForm((prev) => ({ ...prev, imgUrl: dataUrl }));
      setError('');
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setImgPreview('');
    setForm((prev) => ({ ...prev, imgUrl: '' }));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!form.title.trim()) { setError('상품명을 입력해주세요.'); return; }
    if (!form.price || isNaN(Number(form.price)) || Number(form.price) <= 0) {
      setError('올바른 가격을 입력해주세요.'); return;
    }
    if (!form.content.trim()) { setError('상품 설명을 입력해주세요.'); return; }

    dispatch(addProduct({
      title: form.title.trim(),
      price: Number(form.price),
      calorie: form.calorie ? Number(form.calorie) : null,
      content: form.content.trim(),
      imgUrl: form.imgUrl || 'img/fruit1.jpg',
    }));

    setSuccess(`"${form.title.trim()}" 상품이 등록되었습니다! 홈 화면에서 확인할 수 있습니다.`);
    setForm(EMPTY);
    setImgPreview('');
  };

  return (
    <div className="product-add-wrap">

      <div className="product-add-header">
        <button className="product-add-back" onClick={() => navigate(-1)}>← 뒤로</button>
        <div>
          <h2 className="product-add-title">상품 등록</h2>
          <p className="product-add-subtitle">새 상품을 등록하면 홈 화면 목록에 즉시 반영됩니다.</p>
        </div>
      </div>

      <div className="product-add-card">

        {error && <div className="product-add-error">{error}</div>}
        {success && (
          <div className="product-add-success">
            {success}
            <p style={{ marginTop: '8px', fontSize: '13px', opacity: 0.8 }}>잠시 후 홈 화면으로 이동합니다...</p>
          </div>
        )}

        {!success && (
          <form onSubmit={handleSubmit} className="product-add-form">

            <div className="product-add-grid">
              {/* 상품명 */}
              <div className="product-add-field full">
                <label className="product-add-label">상품명 <span className="required">*</span></label>
                <input
                  name="title"
                  className="product-add-input"
                  placeholder="예: 제주 한라봉 3kg"
                  value={form.title}
                  onChange={handleChange}
                />
              </div>

              {/* 가격 */}
              <div className="product-add-field">
                <label className="product-add-label">가격 (원) <span className="required">*</span></label>
                <input
                  name="price"
                  type="number"
                  className="product-add-input"
                  placeholder="예: 18000"
                  value={form.price}
                  onChange={handleChange}
                />
              </div>

              {/* 칼로리 */}
              <div className="product-add-field">
                <label className="product-add-label">칼로리 (kcal / 100g)</label>
                <input
                  name="calorie"
                  type="number"
                  className="product-add-input"
                  placeholder="예: 45"
                  value={form.calorie}
                  onChange={handleChange}
                  min="0"
                />
              </div>

              {/* 이미지 업로드 */}
              <div className="product-add-field full">
                <label className="product-add-label">상품 이미지</label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={handleImageChange}
                />
                {imgPreview ? (
                  <div className="img-upload-preview-wrap">
                    <img src={imgPreview} alt="미리보기" className="img-upload-preview" />
                    <button type="button" className="img-upload-remove" onClick={handleRemoveImage}>
                      ✕ 이미지 제거
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="img-upload-btn"
                    onClick={() => fileInputRef.current.click()}
                  >
                    📷 이미지 업로드
                    <span className="img-upload-hint">JPG, PNG, WEBP · 최대 5MB</span>
                  </button>
                )}
              </div>

              {/* 상품 설명 */}
              <div className="product-add-field full">
                <label className="product-add-label">상품 설명 <span className="required">*</span></label>
                <textarea
                  name="content"
                  className="product-add-textarea"
                  placeholder="예: 제주도 청정 지역에서 재배한 당도 높은 한라봉입니다."
                  value={form.content}
                  onChange={handleChange}
                  rows={3}
                />
              </div>
            </div>

            {/* 미리보기 */}
            {form.title && (
              <div className="product-add-preview">
                <p className="product-add-preview-label">미리보기</p>
                <div className="product-add-preview-card">
                  {imgPreview && (
                    <img src={imgPreview} alt={form.title} className="product-add-preview-img" />
                  )}
                  <span className="product-add-preview-name">{form.title}</span>
                  {form.price && (
                    <span className="product-add-preview-price">
                      {Number(form.price).toLocaleString()}원
                    </span>
                  )}
                  {form.calorie && (
                    <span className="product-add-preview-cal">🔥 {form.calorie}kcal</span>
                  )}
                </div>
              </div>
            )}

            <div className="product-add-actions">
              <button type="button" className="product-add-cancel" onClick={() => navigate('/')}>
                취소
              </button>
              <button type="submit" className="product-add-submit">
                🍎 상품 등록
              </button>
            </div>

          </form>
        )}
      </div>
    </div>
  );
}

export default ProductAdd;
