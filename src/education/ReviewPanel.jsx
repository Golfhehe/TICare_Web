import React, { useCallback, useEffect, useState } from 'react';
import { Download, ShieldCheck, Check, X, AlertTriangle, AlertCircle } from 'lucide-react';
import { supabase } from '../supabase';
import { mutate } from '../lib/db';
import { tagLabel } from '../lib/eduTags';
import { ageLabel, kindLabel, kindIcon, STATUS_LABEL, openResource } from './resourceUtils';

const FIELDS = 'id,title,description,audience,kind,storage_path,external_url,status,tags,review_note,reviewed_at,created_at,author_id';
const NOTE_MAX = 500;

export default function ReviewPanel({ user, role, notify }) {
  const [pending, setPending] = useState([]);
  const [history, setHistory] = useState([]);
  const [notes, setNotes] = useState({});
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');
  
  // States phục vụ cho chức năng Gỡ bài của Admin
  const [revokingId, setRevokingId] = useState(null);
  const [revokeReason, setRevokeReason] = useState('');

  const load = useCallback(async () => {
    if (!supabase) { setError('Chưa kết nối Supabase.'); return; }
    setLoading(true); 
    setError('');
    
    // Tải song song 2 danh sách
    const [p, h] = await Promise.all([
      // Lấy danh sách đang chờ duyệt
      supabase.from('education_resources')
        .select(FIELDS)
        .eq('status', 'pending')
        .order('created_at', { ascending: true })
        .limit(100),
        
      // Lấy danh sách ĐÃ XỬ LÝ (Khác pending) -> Đã fix lỗi không hiện bài
      supabase.from('education_resources')
        .select(FIELDS)
        .neq('status', 'pending') 
        .order('reviewed_at', { ascending: false, nullsFirst: false })
        .order('created_at', { ascending: false })
        .limit(20)
    ]);

    if (p.error || h.error) {
      setError('Không tải được danh sách: ' + (p.error || h.error).message);
    } else { 
      setPending(p.data || []); 
      setHistory(h.data || []); 
    }
    setLoading(false);
  }, []);

  useEffect(() => { 
    if (role === 'admin') load(); 
  }, [role, load]);

  if (role !== 'admin') {
    return (
      <div className="edu-v3-empty">
        <ShieldCheck size={35} />
        <b>Chỉ quản trị viên mới xem được mục này</b>
      </div>
    );
  }

  // Hàm Quyết định (Duyệt hoặc Từ chối bình thường)
  async function decide(r, approved, customNote = null) {
    const note = customNote !== null ? customNote : (notes[r.id] || '').trim();
    if (!approved && !note) { 
      notify?.('Hãy ghi lý do từ chối để tác giả chỉnh sửa.'); 
      return; 
    }
    
    setBusyId(r.id);
    try {
      await mutate(supabase.from('education_resources').update({
        status: approved ? 'approved' : 'rejected', 
        review_note: note || null,
        reviewed_by: user.id, 
        reviewed_at: new Date().toISOString(),
      }).eq('id', r.id));
      
      notify?.(approved ? 'Đã duyệt học liệu.' : 'Đã từ chối/gỡ học liệu.');
      setNotes(n => Object.fromEntries(Object.entries(n).filter(([k]) => k !== r.id)));
      await load(); // Tải lại danh sách
    } catch (err) { 
      notify?.('Không thể xử lý: ' + err.message); 
    } finally { 
      setBusyId(null); 
    }
  }

  // Hàm Submit cho việc Gỡ bài
  function submitRevoke(r) {
    if (!revokeReason.trim()) {
      alert("Vui lòng nhập lý do gỡ học liệu để thông báo cho giáo viên.");
      return;
    }
    // Dùng lại hàm decide, truyền false (Từ chối) và ép vào lý do Gỡ bài
    decide(r, false, `[Gỡ bài bởi Admin]: ${revokeReason}`);
    setRevokingId(null);
    setRevokeReason('');
  }

  const chips = r => r.tags?.length > 0 && (
    <div className="edu-v3-chips">
      {r.tags.map(t => <span key={t}>{tagLabel(t)}</span>)}
    </div>
  );

  return (
    <>
      <div className="edu-v3-library-head">
        <div>
          <h2>Quản trị học liệu</h2>
          <p>Duyệt học liệu do giáo viên gửi. Khi từ chối hoặc gỡ bài, ghi rõ lý do để tác giả chỉnh sửa và gửi lại.</p>
        </div>
      </div>
      
      {error && <p className="edu-v3-error" role="alert">{error}</p>}
      
      {/* 1. DANH SÁCH CHỜ DUYỆT */}
      <h3 className="edu-v3-subhead">Chờ duyệt ({pending.length})</h3>
      
      {loading && pending.length === 0 ? <p>Đang tải...</p> : pending.length === 0 ? (
        <div className="edu-v3-empty"><ShieldCheck size={35} /><b>Không có học liệu nào chờ duyệt</b></div>
      ) : (
        <div className="edu-v3-grid">
          {pending.map(r => (
            <article className="edu-v3-tile" key={r.id}>
              <span className="edu-v3-tile-icon">{kindIcon(r.kind)}</span>
              <span className="edu-v3-tag">{ageLabel(r.audience)} · {kindLabel(r.kind)}</span>
              <b>{r.title}</b>
              <p>{r.description || 'Không có mô tả.'}</p>
              {chips(r)}
              
              <button className="btn btn-outline" type="button" onClick={() => openResource(r, notify)}>
                <Download size={16} /> Xem học liệu
              </button>
              
              <label className="edu-v3-notefield">Ghi chú (bắt buộc khi từ chối, tối đa {NOTE_MAX})
                <textarea rows={2} maxLength={NOTE_MAX} value={notes[r.id] || ''} onChange={e => setNotes(n => ({ ...n, [r.id]: e.target.value }))} />
              </label>
              
              <div className="edu-v3-review">
                <button type="button" disabled={busyId === r.id} onClick={() => decide(r, true)}>Duyệt</button>
                <button type="button" className="danger" disabled={busyId === r.id} onClick={() => decide(r, false)}>Từ chối</button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* 2. DANH SÁCH ĐÃ XỬ LÝ (KHO QUẢN TRỊ - CÓ THÊM NÚT GỠ BÀI) */}
      <h3 className="edu-v3-subhead" style={{ marginTop: '40px' }}>Đã xử lý gần đây ({history.length})</h3>
      
      {history.length === 0 ? (
        <p className="edu-v3-muted">Chưa có học liệu nào được xử lý.</p>
      ) : (
        <ul className="edu-v3-history">
          {history.map(r => (
            <li key={r.id} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', width: '100%' }}>
                <div>
                  <b>{r.title}</b>
                  <span>
                    {ageLabel(r.audience)} · {kindLabel(r.kind)}
                    {r.reviewed_at ? ' · ' + new Date(r.reviewed_at).toLocaleDateString('vi-VN') : ''}
                  </span>
                  {r.review_note && <em style={{ color: '#b91c1c', marginTop: '4px' }}>Lý do: {r.review_note}</em>}
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span className={'edu-v3-badge ' + r.status}>{STATUS_LABEL[r.status] || r.status}</span>
                  
                  {/* Nếu bài đã duyệt, Admin có quyền bấm Gỡ */}
                  {r.status === 'approved' && revokingId !== r.id && (
                    <button 
                      onClick={() => setRevokingId(r.id)}
                      disabled={busyId === r.id}
                      style={{ background: 'transparent', border: '1px solid #ef4444', color: '#ef4444', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '4px' }}
                    >
                      <AlertTriangle size={14}/> Gỡ bài
                    </button>
                  )}
                </div>
              </div>

              {/* Form nhập lý do gỡ bài hiện ra khi bấm nút Gỡ bài */}
              {revokingId === r.id && (
                <div style={{ display: 'flex', gap: '8px', marginTop: '8px', padding: '12px', background: '#fef2f2', borderRadius: '8px', border: '1px solid #fecaca' }}>
                  <input 
                    autoFocus
                    placeholder="Lý do gỡ học liệu (sai kiến thức, lỗi file...)" 
                    value={revokeReason} 
                    onChange={e => setRevokeReason(e.target.value)}
                    style={{ flex: 1, padding: '6px 10px', borderRadius: '4px', border: '1px solid #f87171', outline: 'none' }}
                  />
                  <button onClick={() => submitRevoke(r)} disabled={busyId === r.id} style={{ background: '#ef4444', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer' }}>Gỡ ngay</button>
                  <button onClick={() => { setRevokingId(null); setRevokeReason(''); }} disabled={busyId === r.id} style={{ background: 'transparent', color: '#475569', border: '1px solid #cbd5e1', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer' }}>Hủy</button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </>;
}
