import React, { useCallback, useEffect, useState } from 'react';
import { UploadCloud, Download, Trash2, X, BookOpen, Edit2, AlertTriangle } from 'lucide-react';
import { supabase } from '../supabase';
import { mutate } from '../lib/db';
import { uid } from '../lib/uid';
import { sanitizeTags, tagLabel } from '../lib/eduTags';
import { AGES, ageLabel, kindLabel, kindIcon, STATUS_LABEL, openResource } from './resourceUtils';
import TagPicker from './TagPicker';
import Modal from '../components/Modal';

const FIELDS = 'id,title,description,audience,kind,storage_path,external_url,status,tags,review_note,created_at';

export default function MyResources({ user, notify, openAuth }) {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState(null);
  
  // States cho Form Upload Mới
  const [isUploading, setIsUploading] = useState(false);
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [age, setAge] = useState('all');
  const [kind, setKind] = useState('slide');
  const [extUrl, setExtUrl] = useState('');
  const [tags, setTags] = useState([]);

  // States cho Modal Chỉnh sửa
  const [editingItem, setEditingItem] = useState(null);
  const [editForm, setEditForm] = useState({ title: '', description: '', audience: 'all', kind: 'slide', external_url: '', tags: [] });

  const load = useCallback(async () => {
    if (!user || !supabase) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('education_resources')
        .select(FIELDS)
        .eq('author_id', user.id)
        .order('created_at', { ascending: false });
      if (error) throw error;
      setList(data || []);
    } catch (err) {
      console.error(err);
      notify?.('Không thể tải học liệu: ' + err.message);
    } finally {
      setLoading(false);
    }
  }, [user, notify]);

  useEffect(() => { load(); }, [load]);

  // HÀM 1: Đăng tải học liệu MỚI
  async function submit(e) {
    e.preventDefault();
    if (!user) { openAuth?.(); return; }
    if (!title.trim() || !extUrl.trim()) return;
    
    setIsUploading(true);
    try {
      const cleanTags = sanitizeTags(tags);
      const query = supabase.from('education_resources').insert([{
        id: uid(),
        author_id: user.id,
        title: title.trim(),
        description: desc.trim() || null,
        audience: age,
        kind,
        external_url: extUrl.trim(),
        tags: cleanTags,
        status: 'pending'
      }]);
      
      await mutate(query, { expectRows: false });
      
      setTitle(''); setDesc(''); setExtUrl(''); setTags([]);
      notify?.('Đã gửi học liệu. Đang chờ duyệt.');
      load();
    } catch (err) {
      console.error(err);
      notify?.('Lỗi gửi học liệu: ' + err.message);
    } finally {
      setIsUploading(false);
    }
  }

  // HÀM 2: Mở Modal chỉnh sửa
  function openEditModal(item) {
    setEditingItem(item);
    setEditForm({
      title: item.title,
      description: item.description || '',
      audience: item.audience || 'all',
      kind: item.kind || 'slide',
      external_url: item.external_url || '',
      tags: item.tags || []
    });
  }

  // HÀM 3: Lưu lại dữ liệu chỉnh sửa
  async function saveEdit(e) {
    e.preventDefault();
    if (!editForm.title.trim()) return;
    setBusyId(editingItem.id);
    
    try {
      // Logic an toàn: Nếu học liệu đã duyệt mà bị sửa lại -> Đưa về chờ duyệt
      const newStatus = editingItem.status === 'approved' ? 'pending' : editingItem.status;
      const cleanTags = sanitizeTags(editForm.tags);

      const updates = {
        title: editForm.title.trim(),
        description: editForm.description.trim() || null,
        audience: editForm.audience,
        kind: editForm.kind,
        external_url: editForm.external_url.trim(),
        tags: cleanTags,
        status: newStatus,
        review_note: null // Xóa bỏ lời nhắc nhở cũ của Admin nếu có
      };

      const query = supabase.from('education_resources').update(updates).eq('id', editingItem.id);
      await mutate(query);
      
      notify?.('Đã cập nhật học liệu thành công.');
      setEditingItem(null);
      load();
    } catch (err) {
      console.error(err);
      notify?.('Lỗi cập nhật học liệu: ' + err.message);
    } finally {
      setBusyId(null);
    }
  }

  // HÀM 4: Xóa học liệu
  async function remove(id) {
    if (!window.confirm('Xóa vĩnh viễn học liệu này?')) return;
    setBusyId(id);
    try {
      const query = supabase.from('education_resources').delete().eq('id', id).eq('author_id', user.id);
      await mutate(query);
      setList(prev => prev.filter(i => i.id !== id));
      notify?.('Đã xóa học liệu.');
    } catch (err) {
      console.error(err);
      notify?.('Lỗi xóa học liệu: ' + err.message);
    } finally {
      setBusyId(null);
    }
  }

  if (!user) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <h3 style={{ color: '#1e293b' }}>Học liệu của tôi</h3>
        <p style={{ color: '#64748b', marginBottom: '20px' }}>Vui lòng đăng nhập để gửi và quản lý học liệu.</p>
        <button onClick={openAuth} style={{ background: '#0f9885', color: 'white', padding: '10px 20px', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>Đăng nhập ngay</button>
      </div>
    );
  }

  return (
    <div style={{ padding: '24px', maxWidth: '1000px', margin: '0 auto' }}>
      
      {/* KHU VỰC 1: FORM TẠO HỌC LIỆU MỚI */}
      <div style={{ marginBottom: '40px', background: 'white', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
        <h3 style={{ margin: '0 0 8px 0', fontSize: '18px', color: '#1e293b' }}>Đăng tải học liệu mới</h3>
        <p style={{ color: '#64748b', fontSize: '13px', marginBottom: '20px' }}>Admin sẽ duyệt nội dung trước khi hiển thị công khai trên Thư viện Cộng đồng.</p>
        
        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Liên kết học liệu (Google Drive, Youtube, Scratch...)</label>
            <input required type="url" value={extUrl} onChange={e=>setExtUrl(e.target.value)} placeholder="https://..." style={{ width: '100%', padding: '10px 14px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '14px' }} />
          </div>
          
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
            <div style={{ flex: '2 1 300px' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Tiêu đề</label>
              <input required value={title} onChange={e=>setTitle(e.target.value)} placeholder="Tên bài giảng, trò chơi..." style={{ width: '100%', padding: '10px 14px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '14px' }} />
            </div>
            <div style={{ flex: '1 1 150px' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Đối tượng</label>
              <select value={age} onChange={e=>setAge(e.target.value)} style={{ width: '100%', padding: '10px 14px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '14px' }}>
                <option value="all">Tất cả</option>
                {Object.entries(AGES).map(([k,v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            <div style={{ flex: '1 1 150px' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Định dạng</label>
              <select value={kind} onChange={e=>setKind(e.target.value)} style={{ width: '100%', padding: '10px 14px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '14px' }}>
                <option value="slide">Bài giảng (Slide/PDF)</option>
                <option value="game">Trò chơi tương tác</option>
                <option value="activity">Hoạt động nhóm</option>
                <option value="video">Video</option>
              </select>
            </div>
          </div>
          
          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Mô tả ngắn (Tùy chọn)</label>
            <input value={desc} onChange={e=>setDesc(e.target.value)} placeholder="Mô tả nội dung trọng tâm..." style={{ width: '100%', padding: '10px 14px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '14px' }} />
          </div>
          
          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Thẻ phân loại (Giúp học viên dễ tìm kiếm)</label>
            <div style={{ padding: '12px', border: '1px solid #cbd5e1', borderRadius: '8px', background: '#f8fafc' }}>
               <TagPicker selected={tags} onChange={setTags} />
            </div>
          </div>
          
          <button type="submit" disabled={isUploading} style={{ alignSelf: 'flex-start', background: '#0f9885', color: 'white', border: 'none', padding: '12px 24px', borderRadius: '8px', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '8px', cursor: isUploading ? 'wait' : 'pointer' }}>
            <UploadCloud size={18} /> {isUploading ? 'Đang gửi...' : 'Gửi học liệu'}
          </button>
        </form>
      </div>

      {/* KHU VỰC 2: DANH SÁCH HỌC LIỆU ĐÃ ĐĂNG */}
      <h3 style={{ fontSize: '18px', color: '#1e293b', marginBottom: '16px' }}>Quản lý bài đăng của bạn ({list.length})</h3>
      
      {loading ? (
         <div style={{ color: '#64748b' }}>Đang tải danh sách học liệu...</div>
      ) : list.length === 0 ? (
         <div style={{ padding: '30px', background: '#f8fafc', borderRadius: '12px', color: '#64748b', textAlign: 'center', border: '1px dashed #cbd5e1' }}>Bạn chưa đăng tải học liệu nào.</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
          {list.map(item => (
            <div key={item.id} style={{ border: '1px solid #e2e8f0', borderRadius: '12px', padding: '20px', background: 'white', display: 'flex', flexDirection: 'column' }}>
              
              <div style={{ fontSize: '11px', color: '#0f9885', fontWeight: '600', textTransform: 'uppercase', marginBottom: '8px', display: 'flex', justifyContent: 'space-between' }}>
                <span>{ageLabel(item.audience)} • {kindLabel(item.kind)}</span>
                <span style={{ 
                  padding: '2px 8px', borderRadius: '12px', fontSize: '10px',
                  background: item.status === 'approved' ? '#dcfce7' : item.status === 'rejected' ? '#fee2e2' : '#fef3c7',
                  color: item.status === 'approved' ? '#166534' : item.status === 'rejected' ? '#991b1b' : '#b45309'
                }}>
                  {STATUS_LABEL[item.status] || item.status}
                </span>
              </div>
              
              <h4 style={{ margin: '0 0 8px 0', fontSize: '16px', color: '#1e293b', lineHeight: '1.4' }}>{item.title}</h4>
              <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '16px', flex: 1 }}>{item.description || 'Không có mô tả'}</p>
              
              {/* Lời nhắn từ chối của Admin */}
              {item.status === 'rejected' && item.review_note && (
                <div style={{ marginBottom: '16px', padding: '10px', background: '#fef2f2', borderRadius: '8px', fontSize: '12px', color: '#b91c1c', display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                  <AlertTriangle size={14} style={{ flexShrink: 0, marginTop: '2px' }} />
                  <span><b>Admin từ chối:</b> {item.review_note}</span>
                </div>
              )}
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f1f5f9', paddingTop: '16px' }}>
                <button onClick={() => openResource(item)} style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px' }}>
                  {kindIcon(item.kind) || <BookOpen size={14}/>} Mở xem
                </button>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <button onClick={() => openEditModal(item)} disabled={busyId === item.id} style={{ background: 'none', border: 'none', color: '#3b82f6', cursor: 'pointer' }} title="Sửa học liệu"><Edit2 size={16}/></button>
                  <button onClick={() => remove(item.id)} disabled={busyId === item.id} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }} title="Xóa vĩnh viễn"><Trash2 size={16}/></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* KHU VỰC 3: MODAL CHỈNH SỬA (Lớp phủ mờ) */}
      {editingItem && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15, 23, 42, 0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999, backdropFilter: 'blur(2px)' }}>
          <form onSubmit={saveEdit} style={{ background: 'white', width: '600px', maxWidth: '90%', borderRadius: '16px', padding: '24px', position: 'relative', maxHeight: '90vh', overflowY: 'auto' }}>
            
            <button type="button" onClick={() => setEditingItem(null)} style={{ position: 'absolute', top: '20px', right: '20px', background: '#f1f5f9', border: 'none', borderRadius: '50%', width: '32px', height: '32px', display: 'grid', placeItems: 'center', cursor: 'pointer', color: '#64748b' }}><X size={18}/></button>
            
            <h3 style={{ margin: '0 0 8px 0', fontSize: '20px', color: '#1e293b' }}>Chỉnh sửa học liệu</h3>
            
            {editingItem.status === 'approved' ? (
              <div style={{ padding: '10px 14px', background: '#fffbeb', color: '#b45309', borderRadius: '8px', fontSize: '13px', marginBottom: '20px', display: 'flex', gap: '8px' }}>
                <AlertTriangle size={16} style={{ flexShrink: 0 }}/> 
                <span>Vì học liệu này <b>đã được duyệt</b>, mọi thay đổi (tiêu đề, link, nội dung) sẽ làm học liệu chuyển về trạng thái <b>Chờ duyệt</b> để Admin kiểm tra lại tính an toàn.</span>
              </div>
            ) : editingItem.status === 'rejected' ? (
               <div style={{ padding: '10px 14px', background: '#fef2f2', color: '#b91c1c', borderRadius: '8px', fontSize: '13px', marginBottom: '20px', display: 'flex', gap: '8px' }}>
                 <AlertTriangle size={16} style={{ flexShrink: 0 }}/> 
                 <span>Học liệu đang bị từ chối. Sửa chữa và lưu lại sẽ gửi yêu cầu duyệt mới (Re-submit) đến Admin.</span>
               </div>
            ) : (
               <div style={{ marginBottom: '24px' }}></div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Liên kết học liệu</label>
                <input required type="url" value={editForm.external_url} onChange={e => setEditForm({...editForm, external_url: e.target.value})} style={{ width: '100%', padding: '10px 14px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '14px' }} />
              </div>
              <div style={{ display: 'flex', gap: '16px' }}>
                <div style={{ flex: '2 1 200px' }}>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Tiêu đề</label>
                  <input required value={editForm.title} onChange={e => setEditForm({...editForm, title: e.target.value})} style={{ width: '100%', padding: '10px 14px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '14px' }} />
                </div>
                <div style={{ flex: '1 1 100px' }}>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Đối tượng</label>
                  <select value={editForm.audience} onChange={e => setEditForm({...editForm, audience: e.target.value})} style={{ width: '100%', padding: '10px 14px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '14px' }}>
                    <option value="all">Tất cả</option>
                    {Object.entries(AGES).map(([k,v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Định dạng</label>
                <select value={editForm.kind} onChange={e => setEditForm({...editForm, kind: e.target.value})} style={{ width: '100%', padding: '10px 14px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '14px' }}>
                  <option value="slide">Bài giảng (Slide/PDF)</option>
                  <option value="game">Trò chơi tương tác</option>
                  <option value="activity">Hoạt động nhóm</option>
                  <option value="video">Video</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Mô tả</label>
                <textarea value={editForm.description} onChange={e => setEditForm({...editForm, description: e.target.value})} rows="3" style={{ width: '100%', padding: '10px 14px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '14px', resize: 'vertical' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Thẻ (Tags)</label>
                <div style={{ padding: '12px', border: '1px solid #cbd5e1', borderRadius: '8px', background: '#f8fafc' }}>
                  <TagPicker selected={editForm.tags} onChange={tags => setEditForm({...editForm, tags})} />
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '32px' }}>
              <button type="button" onClick={() => setEditingItem(null)} style={{ padding: '10px 20px', borderRadius: '8px', border: '1px solid #cbd5e1', background: 'white', cursor: 'pointer', fontWeight: '500' }}>Hủy bỏ</button>
              <button type="submit" disabled={busyId === editingItem.id} style={{ padding: '10px 24px', borderRadius: '8px', border: 'none', background: '#0f9885', color: 'white', fontWeight: '500', cursor: busyId === editingItem.id ? 'wait' : 'pointer' }}>
                {busyId === editingItem.id ? 'Đang lưu...' : 'Lưu và Gửi lại'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
