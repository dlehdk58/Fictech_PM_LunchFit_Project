import { useEffect } from 'react';

/** 추천 거절 사유 선택 바텀시트. 선택한 사유는 다음 추천 가중치에 반영된다. */
export default function RejectSheet({ item, reasons, onPick, onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="reject-title" onClick={(e) => e.stopPropagation()}>
        <h3 id="reject-title">{item.menu.name}, 어떤 점이 아쉬운가요?</h3>
        <p className="muted small">알려주시면 다음 추천에 반영할게요.</p>
        <div className="stack-sm">
          {reasons.map((r) => (
            <button key={r.value} className="btn block option" onClick={() => onPick(r.value)}>{r.label}</button>
          ))}
        </div>
        <button className="btn ghost block mt" onClick={onClose}>취소</button>
      </div>
    </div>
  );
}
