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
  
  // State quản lý UI cho tính năng Gỡ bài
  const [revokingId, setRevokingId] = useState(null);
  const [revokeReason, setRevokeReason] = useState("");

  const load = useCallback(async () => {
    if (!supabase) { setError('Chưa kết nối Supabase.'); return; }
    setLoading(true); 
    setError('');
    
    try {
      // 1. Tải danh sách Chờ duyệt (pending)
      const { data: pendingData, error: err1 } = await supabase
        .from('education_resources') // Thay bằng tên bảng chuẩn của ông nếu khác
        .select(FIELDS)
        .eq('status', 'pending')
        .order('created_at', { ascending: false });
        
      if (err1) throw err1;

      // 2. Tải danh sách Đã xử lý (approved, rejected, hidden)
      const { data: historyData, error: err2 } = await supabase
        .from('education_resources')
        .select(FIELDS)
        .neq('status', 'pending') // ĐÃ FIX LỖI Ở ĐÂY: Lấy tất cả trừ pending
        .order('reviewed_at', { ascending: false, nullsFirst: false })
        .order('created_at', { ascending: false })
        .limit(20); // Giới hạn 20 bài gần nhất cho nhẹ web
        
      if (err2) throw err2;

      setPending(pendingData || []);
      setHistory(historyData || []);
    } catch (err) {
      console.error(err);
      setError('Lỗi tải dữ liệu quản trị: ' + err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleNoteChange = (id, text) => {
    if (text.length <= NOTE_MAX) {
      setNotes(prev => ({ ...prev, [id]: text }));
    }
  };

  // Hàm quyết định (Duyệt hoặc Từ chối)
  async function decide(id, newStatus, customNote = null) {
    if (!supabase || busyId) return;
    
    // Nếu từ chối, bắt buộc phải có lý do (nhập tay hoặc truyền vào)
    const finalNote = customNote !== null ? customNote : (notes[id] || '').trim();
    if (newStatus === 'rejected' && !finalNote) {
      notify?.("Vui lòng ghi rõ lý do từ chối để giáo viên chỉnh sửa.");
      return;
    }

    setBusyId(id);
    try {
      const updates = {
        status: newStatus,
        review_note: finalNote || null,
        reviewed_at: new Date().toISOString()
      };

      const query = supabase.from('education_resources').update(updates).eq('id', id);
      await mutate(query); // Dùng hàm an toàn mutate từ db.js
      
      notify?.(`Đã ${newStatus === 'approved' ? 'duyệt' : 'từ chối'} học liệu.`);
      setNotes(prev => ({ ...prev, [id]: '' }));
      load(); // Tải lại danh sách
    } catch (err) {
      console.error(err);
      notify?.("Lỗi xử lý: " + err.message);
    } finally {
      setBusyId(null);
    }
  }
  
  // Hàm nộp Gỡ bài
  function submitRevoke(id) {
    if (!revokeReason.trim()) {
      alert("Vui lòng nhập lý do gỡ học liệu.");
      return;
    }
    decide(id, 'rejected', `[Admin gỡ bài]: ${revokeReason}`);
    setRevokingId(null);
    setRevokeReason("");
  }

  // --- HÀM RENDER ---
  if (!role || role !== 'admin') {
    return <div style={{ padding: '24px', color: '#ef4444' }}>Bạn không có quyền truy cập khu vực này.</div>;
  }

  return (
    <div style={{ maxWidth: '900px' }}>
      <div style={{ marginBottom: '32px' }}>
        <h2 style={{ fontSize: '20px', marginBottom: '8px', color: '#1e293b' }}>Quản trị học liệu</h2>
        <p style={{ color: '#64748b', fontSize: '14px' }}>Duyệt học liệu do giáo viên gửi. Khi từ chối hoặc gỡ bài, vui lòng ghi rõ lý do để tác giả chỉnh sửa và gửi lại.</p>
      </div>

      {error && <div style={{ background: '#fef2f2', color: '#ef4444', padding: '12px', borderRadius: '8px', marginBottom: '24px' }}>{error}</div>}

      {/* --- KHU VỰC CHỜ DUYỆT --- */}
      <h3 style={{ fontSize: '16px', color: '#0f9885', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '600' }}>
        Chờ duyệt ({pending.length})
      </h3>
      
      {loading && pending.length === 0 ? (
        <div style={{ padding: '20px', textAlign: 'center', color: '#94a3b8' }}>Đang tải dữ liệu...</div>
      ) : pending.length === 0 ? (
        <div style={{ padding: '40px', border: '1px dashed #cbd5e1', borderRadius: '12px', textAlign: 'center', color: '#94a3b8', marginBottom: '40px', background: '#f8fafc' }}>
          <ShieldCheck size={32} style={{ opacity: 0.5, marginBottom: '8px' }} />
          <div>Không có học liệu nào chờ duyệt</div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '40px' }}>
          {pending.map(item => (
            <div key={item.id} style={{ display: 'flex', flexDirection: 'column', padding: '20px', border: '1px solid #e2e8f0', borderRadius: '12px', background: 'white', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                <div>
                  <div style={{ fontSize: '11px', color: '#0f9885', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '4px' }}>
                    {ageLabel(item.audience)} • {kindLabel(item.kind)}
                  </div>
                  <h4 style={{ margin: '0 0 6px 0', fontSize: '16px', color: '#1e293b' }}>{item.title}</h4>
                  <p style={{ margin: '0', fontSize: '13px', color: '#475569', maxWidth: '600px', lineHeight: '1.5' }}>{item.description || 'Không có mô tả'}</p>
                  
                  {item.tags && item.tags.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '10px' }}>
                      {item.tags.map(t => (
                        <span key={t} style={{ background: '#f1f5f9', color: '#475569', fontSize: '11px', padding: '3px 8px', borderRadius: '4px' }}>{tagLabel(t)}</span>
                      ))}
                    </div>
                  )}
                </div>
                
                <button onClick={() => openResource(item)} style={{ background: 'white', border: '1px solid #cbd5e1', color: '#334155', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                   {kindIcon(item.kind) || <Download size={14}/>} Xem File
                </button>
              </div>
              
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center', borderTop: '1px solid #f1f5f9', paddingTop: '16px' }}>
                <input 
                  placeholder="Lý do từ chối (Bắt buộc nếu bấm Từ chối)..." 
                  value={notes[item.id] || ''} 
                  onChange={e => handleNoteChange(item.id, e.target.value)}
                  disabled={busyId === item.id}
                  style={{ flex: 1, padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', outline: 'none' }}
                />
                <button onClick={() => decide(item.id, 'approved')} disabled={busyId === item.id} style={{ background: '#10b981', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '6px', cursor: busyId === item.id ? 'wait' : 'pointer', fontWeight: '500' }}>
                  <Check size={16}/> Duyệt
                </button>
                <button onClick={() => decide(item.id, 'rejected')} disabled={busyId === item.id} style={{ background: '#fef2f2', color: '#ef4444', border: 'none', padding: '10px 20px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '6px', cursor: busyId === item.id ? 'wait' : 'pointer', fontWeight: '500' }}>
                  <X size={16}/> Từ chối
                </button>
              </div>

            </div>
          ))}
        </div>
      )}

      {/* --- KHU VỰC ĐÃ XỬ LÝ (KHO QUẢN TRỊ) --- */}
      <h3 style={{ fontSize: '16px', color: '#475569', marginBottom: '16px', borderTop: '1px solid #e2e8f0', paddingTop: '32px', fontWeight: '600' }}>
        Đã xử lý gần đây ({history.length})
      </h3>
      
      {history.length === 0 ? (
        <div style={{ padding: '20px', textAlign: 'center', color: '#94a3b8', fontSize: '13px' }}>Chưa có học liệu nào được xử lý.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {history.map(item => (
            <div key={item.id} style={{ display: 'flex', flexDirection: 'column', padding: '16px', border: '1px solid #f1f5f9', borderRadius: '12px', background: '#f8fafc' }}>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h5 style={{ margin: '0 0 6px 0', fontSize: '15px', color: '#1e293b' }}>{item.title}</h5>
                  <div style={{ fontSize: '12px', color: '#64748b', display: 'flex', gap: '12px' }}>
                    <span>{ageLabel(item.audience)}</span>
                    <span>• Tác giả: {item.author_id?.substring(0,8)}...</span>
                  </div>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                  <span style={{ fontSize: '12px', fontWeight: '600', padding: '4px 10px', borderRadius: '20px', background: item.status === 'approved' ? '#dcfce7' : item.status === 'rejected' ? '#fee2e2' : '#f1f5f9', color: item.status === 'approved' ? '#166534' : item.status === 'rejected' ? '#991b1b' : '#475569' }}>
                    {STATUS_LABEL[item.status] || item.status}
                  </span>
                  
                  {/* QUYỀN SINH SÁT ADMIN: Gỡ bài */}
                  {item.status === 'approved' && revokingId !== item.id && (
                    <button 
                      onClick={() => setRevokingId(item.id)} 
                      disabled={busyId === item.id}
                      style={{ background: 'white', border: '1px solid #ef4444', color: '#ef4444', padding: '6px 12px', borderRadius: '6px', fontSize: '11px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: '500' }}
                    >
                      <AlertCircle size={14}/> Gỡ bài
                    </button>
                  )}
                </div>
              </div>

              {/* KHUNG NHẬP LÝ DO GỠ BÀI */}
              {revokingId === item.id && (
                <div style={{ marginTop: '16px', padding: '12px', background: 'white', borderRadius: '8px', border: '1px solid #e2e8f0', display: 'flex', gap: '10px' }}>
                  <input 
                    autoFocus
                    placeholder="Nhập lý do gỡ bài (vi phạm bản quyền, sai kiến thức, v.v.)..." 
                    value={revokeReason} 
                    onChange={e => setRevokeReason(e.target.value)}
                    style={{ flex: 1, padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px', outline: 'none' }}
                  />
                  <button onClick={() => submitRevoke(item.id)} disabled={busyId === item.id} style={{ background: '#ef4444', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '500' }}>Xác nhận Gỡ</button>
                  <button onClick={() => { setRevokingId(null); setRevokeReason(""); }} disabled={busyId === item.id} style={{ background: '#f1f5f9', color: '#475569', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '500' }}>Hủy</button>
                </div>
              )}

              {/* HIỂN THỊ LÝ DO (Nếu đã từ chối/gỡ) */}
              {item.status === 'rejected' && item.review_note && (
                <div style={{ marginTop: '12px', padding: '8px 12px', background: '#fef2f2', borderRadius: '6px', fontSize: '12px', color: '#b91c1c', display: 'flex', gap: '6px', alignItems: 'flex-start' }}>
                  <AlertTriangle size={14} style={{ marginTop: '2px', flexShrink: 0 }} /> 
                  <span><b>Lý do từ chối/gỡ:</b> {item.review_note}</span>
                </div>
              )}

            </div>
          ))}
        </div>
      )}
    </div>
  );
}
