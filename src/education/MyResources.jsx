import React, { useCallback, useEffect, useState } from 'react';
import { UploadCloud, Download, Trash2, X, BookOpen } from 'lucide-react';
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

  // States upload
  const [isUploading, setIsUploading] = useState(false);
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [age, setAge] = useState('all');
  const [kind, setKind] = useState('slide');
  const [extUrl, setExtUrl] = useState('');
  const [tags, setTags] = useState([]);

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
      notify?.('Đã gửi học liệu. Chờ admin duyệt.');
      load();
    } catch (err) {
      console.error(err);
      notify?.('Lỗi gửi học liệu: ' + err.message);
    } finally {
      setIsUploading(false);
    }
  }

  async function remove(id) {
    if (!window.confirm('Xoá học liệu này?')) return;
    setBusyId(id);
    try {
      const query = supabase.from('education_resources').delete().eq('id', id).eq('author_id', user.id);
      await mutate(query);
      setList(prev => prev.filter(i => i.id !== id));
      notify?.('Đã xoá học liệu.');
    } catch (err) {
      console.error(err);
      notify?.('Lỗi xoá học liệu: ' + err.message);
    } finally {
      setBusyId(null);
    }
  }

  if (!user) {
    return (
      <div style={{ padding: '24px' }}>
        <p style={{ color: '#64748b' }}>Vui lòng đăng nhập để gửi và quản lý học liệu của bạn.</p>
        <button onClick={openAuth} style={{ padding: '8px 16px', background: '#0f9885', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>Đăng nhập</button>
      </div>
    );
  }

  return (
    <div style={{ padding: '24px', maxWidth: '800px' }}>
      <h2 style={{ fontSize: '20px', marginBottom: '8px' }}>Học liệu của tôi</h2>
      <p style={{ color: '#64748b', fontSize: '14px', marginBottom: '24px' }}>Gửi học liệu mới (PPTX/PDF, Scratch SB3, liên kết HTTPS). Admin sẽ duyệt trước khi hiển thị công khai. Bạn có thể xoá học liệu chưa được duyệt.</p>

      {/* FORM GỬI MỚI */}
      <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '16px', background: 'white', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0', marginBottom: '32px' }}>
        <div>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Link tải học liệu (hoặc link xem)</label>
          <input required type="url" value={extUrl} onChange={e => setExtUrl(e.target.value)} placeholder="https://..." style={{ width: '100%', padding: '10px 14px', border: '1px solid #cbd5e1', borderRadius: '8px' }} />
        </div>
        <div style={{ display: 'flex', gap: '16px' }}>
          <div style={{ flex: 2 }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Tên bài giảng / Trò chơi</label>
            <input required value={title} onChange={e => setTitle(e.target.value)} style={{ width: '100%', padding: '10px 14px', border: '1px solid #cbd5e1', borderRadius: '8px' }} />
          </div>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Lớp</label>
            <select value={age} onChange={e => setAge(e.target.value)} style={{ width: '100%', padding: '10px 14px', border: '1px solid #cbd5e1', borderRadius: '8px', background: 'white' }}>
              {Object.entries(AGES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Loại</label>
            <select value={kind} onChange={e => setKind(e.target.value)} style={{ width: '100%', padding: '10px 14px', border: '1px solid #cbd5e1', borderRadius: '8px', background: 'white' }}>
              <option value="slide">Bài giảng</option>
              <option value="game">Trò chơi</option>
              <option value="activity">Hoạt động</option>
              <option value="video">Video</option>
            </select>
          </div>
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Mô tả ngắn</label>
          <input value={desc} onChange={e => setDesc(e.target.value)} style={{ width: '100%', padding: '10px 14px', border: '1px solid #cbd5e1', borderRadius: '8px' }} />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Thẻ phân loại</label>
          <TagPicker selected={tags} onChange={setTags} />
        </div>
        <button type="submit" disabled={isUploading} style={{ background: '#0f9885', color: 'white', border: 'none', padding: '12px', borderRadius: '8px', fontWeight: '500', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', cursor: isUploading ? 'not-allowed' : 'pointer' }}>
          <UploadCloud size={18} /> {isUploading ? 'Đang gửi...' : 'Gửi học liệu'}
        </button>
      </form>

      {/* DANH SÁCH */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
        {list.map(item => (
          <div key={item.id} style={{ border: '1px solid #e2e8f0', borderRadius: '12px', padding: '20px', background: 'white' }}>
            <div style={{ fontSize: '11px', color: '#0f9885', fontWeight: '600', marginBottom: '8px' }}>{ageLabel(item.audience)} • {kindLabel(item.kind)}</div>
            <h4 style={{ margin: '0 0 8px 0', fontSize: '16px' }}>{item.title}</h4>
            <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '16px' }}>{item.description}</p>
            
            {item.status === 'rejected' && item.review_note && (
              <div style={{ marginBottom: '16px', padding: '10px', background: '#fef2f2', borderRadius: '8px', fontSize: '12px', color: '#b91c1c' }}>
                <b>Lý do từ chối:</b> {item.review_note}
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ 
                padding: '4px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: '600',
                background: item.status === 'approved' ? '#dcfce7' : item.status === 'rejected' ? '#fee2e2' : '#f1f5f9',
                color: item.status === 'approved' ? '#166534' : item.status === 'rejected' ? '#991b1b' : '#475569'
              }}>
                {STATUS_LABEL[item.status] || item.status}
              </span>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button onClick={() => openResource(item)} style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer' }}><BookOpen size={16}/></button>
                <button onClick={() => remove(item.id)} disabled={busyId === item.id} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}><Trash2 size={16}/></button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
