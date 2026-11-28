import React, { useCallback, useEffect, useState } from 'react';
import { Download, ShieldCheck, Check, X, AlertCircle, AlertTriangle } from 'lucide-react';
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
  
  // State phục vụ Gỡ bài
  const [revokingId, setRevokingId] = useState(null);
  const [revokeReason, setRevokeReason] = useState('');

  const load = useCallback(async () => {
    if (!supabase) { setError('Chưa kết nối Supabase.'); return; }
    setLoading(true); setError('');
    try {
      // 1. Chờ duyệt (pending)
      const { data: pData, error: pErr } = await supabase
        .from('education_resources')
        .select(FIELDS)
        .eq('status', 'pending')
        .order('created_at', { ascending: false });
      if (pErr) throw pErr;

      // 2. Đã xử lý (approved / rejected)
      const { data: hData, error: hErr } = await supabase
        .from('education_resources')
        .select(FIELDS)
        .neq('status', 'pending') // Đã fix lỗi: lấy tất cả trừ pending
        .order('reviewed_at', { ascending: false, nullsFirst: false })
        .order('created_at', { ascending: false })
        .limit(20);
      if (hErr) throw hErr;

      setPending(pData || []);
      setHistory(hData || []);
    } catch (err) {
      console.error(err);
      setError('Lỗi tải dữ liệu: ' + err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleNoteChange = (id, text) => {
    if (text.length <= NOTE_MAX) setNotes(prev => ({ ...prev, [id]: text }));
  };

  async function decide(id, newStatus, customNote = null) {
    if (!supabase || busyId) return;
    
    const finalNote = customNote !== null ? customNote : (notes[id] || '').trim();
    if (newStatus === 'rejected' && !finalNote) {
      notify?.("Vui lòng ghi lý do từ chối để giáo viên chỉnh sửa.");
      return;
    }

    setBusyId(id);
    try {
      const query = supabase.from('education_resources').update({
        status: newStatus,
        review_note: finalNote || null,
        reviewed_at: new Date().toISOString()
      }).eq('id', id);
      
      await mutate(query);
      notify?.(`Đã ${newStatus === 'approved' ? 'duyệt' : 'từ chối/gỡ'} học liệu.`);
      setNotes(prev => ({ ...prev, [id]: '' }));
      load();
    } catch (err) {
      console.error(err);
      notify?.("Lỗi xử lý: " + err.message);
    } finally {
      setBusyId(null);
    }
  }

  function submitRevoke(id) {
    if (!revokeReason.trim()) return alert("Vui lòng nhập lý do gỡ bài.");
    decide(id, 'rejected', `[Gỡ bài]: ${revokeReason}`);
    setRevokingId(null);
    setRevokeReason('');
  }

  if (!role || role !== 'admin') {
    return <div style={{ padding: '24px', color: '#ef4444' }}>Bạn không có quyền quản trị.</div>;
  }

  return (
    <div style={{ maxWidth: '900px' }}>
      <h2 style={{ fontSize: '20px', marginBottom: '8px' }}>Quản trị học liệu</h2>
      <p style={{ color: '#64748b', fontSize: '14px', marginBottom: '32px' }}>Duyệt học liệu do giáo viên gửi. Khi từ chối, ghi rõ lý do để tác giả chỉnh sửa và gửi lại.</p>

      {error && <div style={{ background: '#fef2f2', color: '#ef4444', padding: '12px', borderRadius: '8px', marginBottom: '24px' }}>{error}</div>}

      <h3 style={{ fontSize: '16px', color: '#0f9885', marginBottom: '16px', fontWeight: '600' }}>Chờ duyệt ({pending.length})</h3>
      
      {loading && pending.length === 0 ? (
        <div style={{ padding: '20px', color: '#94a3b8' }}>Đang tải...</div>
      ) : pending.length === 0 ? (
        <div style={{ padding: '40px', border: '1px dashed #cbd5e1', borderRadius: '12px', textAlign: 'center', color: '#94a3b8', marginBottom: '40px' }}>
          <ShieldCheck size={32} style={{ opacity: 0.5, marginBottom: '8px' }} />
          <div>Không có học liệu nào chờ duyệt</div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '40px' }}>
          {pending.map(item => (
            <div key={item.id} style={{ display: 'flex', flexDirection: 'column', padding: '20px', border: '1px solid #e2e8f0', borderRadius: '12px', background: 'white' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                <div>
                  <div style={{ fontSize: '11px', color: '#0f9885', fontWeight: '600', marginBottom: '4px' }}>
                    {ageLabel(item.audience)} • {kindLabel(item.kind)}
                  </div>
                  <h4 style={{ margin: '0 0 6px 0', fontSize: '16px' }}>{item.title}</h4>
                  <p style={{ margin: '0', fontSize: '13px', color: '#475569' }}>{item.description || 'Không có mô tả'}</p>
                </div>
                <button onClick={() => openResource(item)} style={{ background: 'white', border: '1px solid #cbd5e1', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', display: 'flex', gap: '6px' }}>
                   {kindIcon(item.kind) || <Download size={14}/>} Xem File
                </button>
              </div>
              
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center', borderTop: '1px solid #f1f5f9', paddingTop: '16px' }}>
                <input 
                  placeholder="Lý do từ chối (Bắt buộc)..." 
                  value={notes[item.id] || ''} 
                  onChange={e => handleNoteChange(item.id, e.target.value)}
                  disabled={busyId === item.id}
                  style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                />
                <button onClick={() => decide(item.id, 'approved')} disabled={busyId === item.id} style={{ background: '#10b981', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', display: 'flex', gap: '6px' }}>
                  <Check size={16}/> Duyệt
                </button>
                <button onClick={() => decide(item.id, 'rejected')} disabled={busyId === item.id} style={{ background: '#fef2f2', color: '#ef4444', border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', display: 'flex', gap: '6px' }}>
                  <X size={16}/> Từ chối
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* KHO QUẢN TRỊ ĐÃ XỬ LÝ (Có chức năng Gỡ Bài) */}
      <h3 style={{ fontSize: '16px', color: '#475569', marginBottom: '16px', borderTop: '1px solid #e2e8f0', paddingTop: '32px', fontWeight: '600' }}>Đã xử lý gần đây ({history.length})</h3>
      
      {history.length === 0 ? (
        <div style={{ padding: '20px', color: '#94a3b8' }}>Chưa có học liệu nào.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {history.map(item => (
            <div key={item.id} style={{ display: 'flex', flexDirection: 'column', padding: '16px', border: '1px solid #f1f5f9', borderRadius: '12px', background: '#f8fafc' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h5 style={{ margin: '0 0 6px 0', fontSize: '15px' }}>{item.title}</h5>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>{ageLabel(item.audience)} • Tác giả: {item.author_id?.substring(0,8)}...</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                  <span style={{ fontSize: '12px', fontWeight: '600', color: item.status === 'approved' ? '#10b981' : '#ef4444' }}>
                    {STATUS_LABEL[item.status] || item.status}
                  </span>
                  {/* Nút Gỡ Bài */}
                  {item.status === 'approved' && revokingId !== item.id && (
                    <button onClick={() => setRevokingId(item.id)} disabled={busyId === item.id} style={{ background: 'white', border: '1px solid #ef4444', color: '#ef4444', padding: '6px 12px', borderRadius: '6px', fontSize: '11px', cursor: 'pointer', display: 'flex', gap: '4px' }}>
                      <AlertCircle size={14}/> Gỡ bài
                    </button>
                  )}
                </div>
              </div>

              {/* Form Gỡ bài */}
              {revokingId === item.id && (
                <div style={{ marginTop: '12px', padding: '12px', background: 'white', borderRadius: '8px', border: '1px solid #e2e8f0', display: 'flex', gap: '10px' }}>
                  <input autoFocus placeholder="Lý do gỡ bài..." value={revokeReason} onChange={e => setRevokeReason(e.target.value)} style={{ flex: 1, padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
                  <button onClick={() => submitRevoke(item.id)} disabled={busyId === item.id} style={{ background: '#ef4444', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer' }}>Xác nhận Gỡ</button>
                  <button onClick={() => { setRevokingId(null); setRevokeReason(''); }} disabled={busyId === item.id} style={{ background: '#f1f5f9', color: '#475569', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer' }}>Hủy</button>
                </div>
              )}

              {item.status === 'rejected' && item.review_note && (
                <div style={{ marginTop: '12px', padding: '8px 12px', background: '#fef2f2', borderRadius: '6px', fontSize: '12px', color: '#b91c1c', display: 'flex', gap: '6px' }}>
                  <AlertTriangle size={14} style={{ flexShrink: 0 }} /> <span>{item.review_note}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
