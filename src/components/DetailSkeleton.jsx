const DetailSkeleton = () => (
  <div className="detail-skeleton-wrap">
    <div className="detail-skeleton-top">
      {/* 이미지 영역 */}
      <div className="detail-skeleton-img" />

      {/* 정보 영역 */}
      <div className="detail-skeleton-info">
        <div className="skeleton-line sk-badge" />
        <div className="skeleton-line sk-title" />
        <div className="skeleton-line sk-price" />
        <div className="skeleton-line sk-text" />
        <div className="skeleton-line sk-text" />
        <div className="skeleton-line sk-text-short" />

        <div className="detail-skeleton-qty">
          <div className="skeleton-line sk-qty-btn" />
          <div className="skeleton-line sk-qty-num" />
          <div className="skeleton-line sk-qty-btn" />
        </div>

        <div className="skeleton-line sk-btn" />
      </div>
    </div>

    {/* 탭 */}
    <div className="detail-skeleton-tabs">
      {[1, 2, 3].map((i) => (
        <div key={i} className="skeleton-line sk-tab" />
      ))}
    </div>

    {/* 탭 내용 */}
    <div className="detail-skeleton-content">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="skeleton-line sk-content-line" style={{ width: `${90 - i * 8}%` }} />
      ))}
    </div>
  </div>
);

export default DetailSkeleton;
