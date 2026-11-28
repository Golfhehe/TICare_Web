import React, { useState } from 'react';
import { supabase } from '../supabase';
import { Check, X, ShieldAlert, AlertCircle } from 'lucide-react';

export default function ReviewPanel({ list = [], reload }) {
  const [busy, setBusy] = useState(false);
  const [rejectId, setRejectId] = useState(null);
  const [feedback, setFeedback] = useState("");

  const pendingList = list.filter(i => i.status === 'pending');
  const processedList = list.filter(i => i.status === 'approved' || i.status === 'rejected');

  // Duyệt học liệu
  async function decide(id, status, adminMessage = null) {
    setBusy(true);
    const { error } = await supabase.from('education_resources')
      .update({ status, admin_feedback: adminMessage })
      .eq('id', id);
    if (!error) reload?.();
    setBusy(false);
  }

  // Xử lý nút Từ chối kèm lý do
  function handleRejectSubmit() {
    if (!feedback.trim()) return alert("Vui lòng nhập lý do từ chối để giáo viên sửa lại.");
    decide(rejectId, 'rejected', feedback);
    setRejectId(null);
    setFeedback("");
  }

  // Quản trị gỡ bài (kể cả đã duyệt)
  function handleRevoke(id) {
    const reason = prompt("Lý do gỡ học liệu khỏi thư viện (vi phạm/sai kiến thức):");
    if (reason) {
      decide(id, 'rejected', `Admin đã gỡ bài: ${reason}`);
    }
  }

  return (
    <div style={{ padding: '24px', maxWidth: '900px' }}>
      <h2 style={{ fontSize: '20px', marginBottom: '8px' }}>Quản trị học liệu</h2>
      <p style={{ color: '#64748b', fontSize: '14px', marginBottom: '32px' }}>Duyệt học liệu do giáo viên gửi. Khi từ chối hoặc gỡ bài, vui lòng ghi rõ lý do để tác giả chỉnh sửa.</p>
      
      {/* KHU VỰC CHỜ DUYỆT */}
      <h3 style={{ fontSize: '16px', color: '#0f9885', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        Chờ duyệt ({pendingList.length})
      </h3>
      
      {pendingList.length === 0 ? (
        <div style={{ padding: '40px', border: '1px dashed #cbd5e1', borderRadius: '12px', textAlign: 'center', color: '#94a3b8', marginBottom: '40px' }}>
          <ShieldAlert size={32} style={{ opacity: 0.5, marginBottom: '8px' }} />
          <div>Không có học liệu nào đang chờ duyệt.</div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '40px' }}>
          {pendingList.map(item => (
            <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px', border: '1px solid #e2e8f0', borderRadius: '12px', background: 'white', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
              <div>
                <div style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '4px' }}>{item.target_grade}</div>
                <h4 style={{ margin: '0 0 6px 0', fontSize: '16px' }}>{item.title}</h4>
                <div style={{ fontSize: '13px', color: '#475569' }}>Tác giả ID: {item.user_id?.substring(0,6)}...</div>
              </div>
              
              {rejectId === item.id ? (
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <input 
                    autoFocus
                    placeholder="Lý do từ chối (bắt buộc)..." 
                    value={feedback} onChange={e=>setFeedback(e.target.value)}
                    style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #ef4444', width: '250px', fontSize: '13px' }}
                  />
                  <button onClick={handleRejectSubmit} disabled={busy} style={{ background: '#ef4444', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: '500' }}>Gửi</button>
                  <button onClick={() => setRejectId(null)} style={{ background: '#f1f5f9', color: '#475569', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer' }}>Hủy</button>
                </div>
              ) : (
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button onClick={() => window.open(item.file_url)} style={{ background: 'white', border: '1px solid #cbd5e1', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', fontWeight: '500' }}>Xem File</button>
                  <button onClick={() => decide(item.id, 'approved')} disabled={busy} style={{ background: '#10b981', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontWeight: '500' }}><Check size={16}/> Duyệt</button>
                  <button onClick={() => setRejectId(item.id)} disabled={busy} style={{ background: '#fef2f2', color: '#ef4444', border: 'none', padding: '8px 16px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontWeight: '500' }}><X size={16}/> Từ chối</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* KHU VỰC KHO QUẢN TRỊ (ĐÃ XỬ LÝ) */}
      <h3 style={{ fontSize: '16px', color: '#475569', marginBottom: '16px', borderTop: '1px solid #e2e8f0', paddingTop: '32px' }}>
        Đã xử lý & Kho dữ liệu ({processedList.length})
      </h3>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {processedList.map(item => (
          <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', border: '1px solid #f1f5f9', borderRadius: '8px', background: '#f8fafc' }}>
            <div>
              <h5 style={{ margin: '0 0 4px 0', fontSize: '14px', color: '#334155' }}>{item.title}</h5>
              <div style={{ fontSize: '12px', color: '#94a3b8' }}>{item.target_grade} • Tác giả: {item.user_id?.substring(0,6)}...</div>
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
              <span style={{ fontSize: '12px', fontWeight: '600', color: item.status === 'approved' ? '#10b981' : '#ef4444' }}>
                {item.status === 'approved' ? 'Đã duyệt công khai' : 'Đã từ chối'}
              </span>
              
              {/* Nút Gỡ bài thần thánh của Admin */}
              {item.status === 'approved' && (
                <button 
                  onClick={() => handleRevoke(item.id)} 
                  disabled={busy}
                  style={{ background: 'white', border: '1px solid #ef4444', color: '#ef4444', padding: '6px 12px', borderRadius: '6px', fontSize: '11px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                >
                  <AlertCircle size={12}/> Gỡ bài (Revoke)
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
