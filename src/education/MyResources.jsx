import React, { useState } from 'react';
import { supabase } from '../supabase';
import { CloudUpload, Edit2, Trash2, X, AlertTriangle } from 'lucide-react';
import TagPicker from './TagPicker';

export default function MyResources({ session, list = [], reload }) {
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  
  // State tạo mới
  const [fileUrl, setFileUrl] = useState('');
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [grade, setGrade] = useState('Lớp 1');
  const [tags, setTags] = useState([]);

  // State chỉnh sửa (Edit Modal)
  const [editingItem, setEditingItem] = useState(null);
  const [editForm, setEditForm] = useState({ title: '', description: '', target_grade: 'Lớp 1', tags: [] });

  // Gửi học liệu MỚI
  async function submit(e) {
    e.preventDefault();
    if (!title || !fileUrl) return;
    setLoading(true);
    try {
      const { error } = await supabase.from('education_resources').insert([{
        user_id: session.user.id,
        title,
        description: desc,
        file_url: fileUrl,
        target_grade: grade,
        tags,
        status: 'pending'
      }]);
      if (!error) {
        setTitle(''); setDesc(''); setFileUrl(''); setTags([]);
        reload?.();
      } else alert(error.message);
    } finally {
      setLoading(false);
    }
  }

  // Mở Modal SỬA
  function openEditModal(item) {
    setEditingItem(item);
    setEditForm({
      title: item.title,
      description: item.description,
      target_grade: item.target_grade,
      tags: item.tags || []
    });
  }

  // Lưu học liệu CHỈNH SỬA
  async function saveEdit(e) {
    e.preventDefault();
    if (!editForm.title) return;
    setBusy(true);
    try {
      // Logic an toàn: Nếu sửa học liệu đã duyệt, phải đưa về chờ duyệt lại
      const newStatus = editingItem.status === 'approved' ? 'pending' : editingItem.status;
      
      const { error } = await supabase.from('education_resources')
        .update({
          title: editForm.title,
          description: editForm.description,
          target_grade: editForm.target_grade,
          tags: editForm.tags,
          status: newStatus,
          admin_feedback: null // Xóa thông báo lỗi cũ nếu có
        })
        .eq('id', editingItem.id);
        
      if (!error) {
        setEditingItem(null);
        reload?.();
      } else alert(error.message);
    } finally {
      setBusy(false);
    }
  }

  // Xóa học liệu
  async function remove(id) {
    if (!window.confirm('Xoá học liệu này?')) return;
    setBusy(true);
    await supabase.from('education_resources').delete().eq('id', id);
    reload?.();
    setBusy(false);
  }

  return (
    <div style={{ padding: '24px' }}>
      <div style={{ maxWidth: '800px', marginBottom: '40px' }}>
        <h2 style={{ fontSize: '20px', marginBottom: '8px' }}>Học liệu của tôi</h2>
        <p style={{ color: '#64748b', fontSize: '14px', marginBottom: '24px' }}>Gửi học liệu mới (PPTX/PDF, Scratch SB3, liên kết HTTPS). Admin sẽ duyệt trước khi hiển thị công khai.</p>
        
        {/* Form Đăng Tải Mới */}
        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '16px', background: 'white', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Link tải học liệu (hoặc link xem)</label>
            <input type="url" required value={fileUrl} onChange={e => setFileUrl(e.target.value)} placeholder="https://..." style={{ width: '100%', padding: '10px 14px', border: '1px solid #cbd5e1', borderRadius: '8px' }} />
          </div>
          <div style={{ display: 'flex', gap: '16px' }}>
            <div style={{ flex: 2 }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Tên bài giảng / Trò chơi</label>
              <input required value={title} onChange={e => setTitle(e.target.value)} placeholder="Nhập tên..." style={{ width: '100%', padding: '10px 14px', border: '1px solid #cbd5e1', borderRadius: '8px' }} />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Lớp</label>
              <select value={grade} onChange={e => setGrade(e.target.value)} style={{ width: '100%', padding: '10px 14px', border: '1px solid #cbd5e1', borderRadius: '8px', background: 'white' }}>
                {['Mầm non', 'Lớp 1', 'Lớp 2', 'Lớp 3'].map(g => <option key={g}>{g}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Mô tả ngắn</label>
            <input value={desc} onChange={e => setDesc(e.target.value)} placeholder="Trọng tâm bài giảng..." style={{ width: '100%', padding: '10px 14px', border: '1px solid #cbd5e1', borderRadius: '8px' }} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Thẻ phân loại (Tags)</label>
            <TagPicker selected={tags} onChange={setTags} />
          </div>
          <button type="submit" disabled={loading} style={{ background: '#0f9885', color: 'white', border: 'none', padding: '12px', borderRadius: '8px', fontWeight: '500', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', cursor: loading ? 'not-allowed' : 'pointer' }}>
            <CloudUpload size={18} /> Gửi học liệu lên thư viện
          </button>
        </form>
      </div>

      {/* Danh sách học liệu đã đăng */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
        {list.map(item => (
          <div key={item.id} style={{ border: '1px solid #e2e8f0', borderRadius: '12px', padding: '20px', background: 'white', position: 'relative' }}>
            <div style={{ fontSize: '12px', color: '#0f9885', fontWeight: '600', marginBottom: '8px' }}>{item.target_grade}</div>
            <h4 style={{ margin: '0 0 8px 0', fontSize: '16px' }}>{item.title}</h4>
            <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '16px' }}>{item.description || 'Không có mô tả'}</p>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
              <span style={{ 
                padding: '4px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: '600',
                background: item.status === 'approved' ? '#dcfce7' : item.status === 'rejected' ? '#fee2e2' : '#fef3c7',
                color: item.status === 'approved' ? '#166534' : item.status === 'rejected' ? '#991b1b' : '#b45309'
              }}>
                {item.status === 'approved' ? 'Đã duyệt' : item.status === 'rejected' ? 'Bị từ chối' : 'Chờ duyệt'}
              </span>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button onClick={() => window.open(item.file_url)} style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer' }}>Mở</button>
                <button onClick={() => openEditModal(item)} disabled={busy} style={{ background: 'none', border: 'none', color: '#3b82f6', cursor: 'pointer' }}><Edit2 size={16}/></button>
                <button onClick={() => remove(item.id)} disabled={busy} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}><Trash2 size={16}/></button>
              </div>
            </div>
            
            {/* Hiển thị lý do từ chối (nếu có) */}
            {item.status === 'rejected' && item.admin_feedback && (
              <div style={{ marginTop: '16px', padding: '10px', background: '#fef2f2', borderRadius: '8px', fontSize: '12px', color: '#b91c1c', display: 'flex', gap: '8px' }}>
                <AlertTriangle size={14} style={{ flexShrink: 0 }} />
                <span><b>Admin nhắn:</b> {item.admin_feedback}</span>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* MODAL CHỈNH SỬA HỌC LIỆU */}
      {editingItem && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15, 23, 42, 0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999 }}>
          <form onSubmit={saveEdit} style={{ background: 'white', width: '500px', borderRadius: '16px', padding: '24px', position: 'relative' }}>
            <button type="button" onClick={() => setEditingItem(null)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}><X size={20}/></button>
            <h3 style={{ margin: '0 0 20px 0', fontSize: '18px' }}>Chỉnh sửa học liệu</h3>
            
            {editingItem.status === 'approved' && (
              <div style={{ padding: '10px', background: '#fffbeb', color: '#b45309', borderRadius: '8px', fontSize: '12px', marginBottom: '16px', display: 'flex', gap: '8px' }}>
                <AlertTriangle size={16}/> <span>Lưu ý: Học liệu đã duyệt khi sửa đổi sẽ quay về trạng thái <b>Chờ duyệt</b> để Admin kiểm tra lại nội dung.</span>
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Tên bài giảng</label>
                <input required value={editForm.title} onChange={e => setEditForm({...editForm, title: e.target.value})} style={{ width: '100%', padding: '10px', border: '1px solid #cbd5e1', borderRadius: '8px' }} />
              </div>
              <div style={{ display: 'flex', gap: '16px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Khối lớp</label>
                  <select value={editForm.target_grade} onChange={e => setEditForm({...editForm, target_grade: e.target.value})} style={{ width: '100%', padding: '10px', border: '1px solid #cbd5e1', borderRadius: '8px' }}>
                    {['Mầm non', 'Lớp 1', 'Lớp 2', 'Lớp 3'].map(g => <option key={g}>{g}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Mô tả</label>
                <textarea value={editForm.description} onChange={e => setEditForm({...editForm, description: e.target.value})} rows="3" style={{ width: '100%', padding: '10px', border: '1px solid #cbd5e1', borderRadius: '8px', resize: 'vertical' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Thẻ (Tags)</label>
                <TagPicker selected={editForm.tags} onChange={tags => setEditForm({...editForm, tags})} />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px' }}>
              <button type="button" onClick={() => setEditingItem(null)} style={{ padding: '10px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', background: 'white', cursor: 'pointer' }}>Hủy</button>
              <button type="submit" disabled={busy} style={{ padding: '10px 16px', borderRadius: '8px', border: 'none', background: '#0f9885', color: 'white', fontWeight: '500', cursor: busy ? 'not-allowed' : 'pointer' }}>Lưu thay đổi</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
