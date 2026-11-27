import React, { useEffect, useState } from 'react';
import { ArrowRight, ScanEye, ClipboardList, UsersRound, Bot, GraduationCap, HeartHandshake, BookOpen, Activity, Heart, History, ShieldCheck } from 'lucide-react';
import { supabase } from '../supabase';
import DueBanner from '../action/DueBanner';
import DemoVideo from './DemoVideoBlock';

const fmt = t => new Date(t).toLocaleDateString('vi-VN');

// ĐÃ SỬA: Biến thành 6 thẻ bằng nhau, tách "Cộng đồng" thành một tính năng cốt lõi
const STEPS = [
  { n: 1, id: 'motion', icon: ScanEye, title: 'Quan sát', tool: 'Motion', desc: 'Quan sát chuyển động trong lớp bằng camera hoặc video mẫu, ngay trên trình duyệt.' },
  { n: 2, id: 'motion', icon: History, title: 'Ghi nhận', tool: 'Lịch sử phiên', desc: 'Lưu số liệu tổng hợp của phiên và xem lại diễn biến theo thời gian.' },
  { n: 3, id: 'assistant', icon: Bot, title: 'Tìm hiểu', tool: 'Chatbot', desc: 'Hỏi trợ lý AI có dẫn nguồn y khoa chuẩn mực để hiểu rõ vấn đề.' },
  { n: 4, id: 'action', icon: ClipboardList, title: 'Lập kế hoạch', tool: 'Action', desc: 'Lên kế hoạch hoạt động giáo dục, giao việc, đặt hạn và theo dõi tiến độ.' },
  { n: 5, id: 'education', icon: GraduationCap, title: 'Học liệu', tool: 'Education', desc: 'Bài học, trò chơi và tài liệu giúp cả lớp hiểu và tôn trọng sự khác biệt.' },
  { n: 6, id: 'community', icon: UsersRound, title: 'Cộng đồng', tool: 'Community', desc: 'Chia sẻ kinh nghiệm, hội chẩn từ xa giữa Giáo viên - Phụ huynh - Chuyên gia.' }
];

export default function Home({ go, goTo, posts = [], user }) {
  const [plans, setPlans] = useState([]);
  const nav = (id, seed) => (goTo ? goTo(id, seed) : go(id));

  useEffect(() => {
    let alive = true;
    setPlans([]);
    if (!supabase || !user?.id) return undefined;
    supabase.from('action_plans').select('id,title,status,plan').eq('owner_id', user.id)
      .then(({ data, error }) => { if (alive && !error) setPlans(data || []); });
    return () => { alive = false; };
  }, [user?.id]);

  return <>
    <div className="hero">
      <div className="hero-content">
        <span className="hero-tag"><span className="glow-dot" /> HỖ TRỢ GIÁO VIÊN · HỌC SINH CÓ TIC TRONG LỚP HỌC</span>
        <h1>Hiểu tic trong lớp học<br /><em>để đồng hành đúng cách.</em></h1>
        <p>TICare hỗ trợ giáo viên quan sát — tìm hiểu — lập kế hoạch — triển khai hoạt động giáo dục; không thay thế chẩn đoán hoặc điều trị y khoa.</p>
        <div className="hero-buttons">
          <button type="button" className="btn btn-mint" onClick={() => nav('motion')}>Bắt đầu quan sát <ScanEye size={17} /></button>
          <button type="button" className="btn btn-ghost" onClick={() => nav('assistant')}>Hỏi trợ lý AI <ArrowRight size={17} /></button>
          
          {/* Nút dành riêng cho Admin tải video */}
          <a href="/TICare_Overview.mp4" download className="btn btn-ghost" style={{ border: '1px dashed rgba(255,255,255,0.6)', background: 'rgba(255,255,255,0.1)' }}>
            ⭳ Tải Video Tổng Quan
          </a>
        </div>
      </div>
      <div className="hero-art" aria-hidden="true"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="heart-core"><HeartHandshake size={70} strokeWidth={1.4} /></div><div className="floating f1"><BookOpen size={19} /> Kiến thức</div><div className="floating f2"><UsersRound size={19} /> Cộng đồng</div><div className="floating f3"><Activity size={19} /> Công nghệ</div></div>
    </div>

    {user && <DueBanner plans={plans} onOpen={id => nav('action', { openPlanId: id })} />}

    {/* ĐÃ SỬA: Đưa Video và Giới hạn y khoa lên sát Hero Banner */}
    <div className="home-media" style={{ marginTop: '30px' }}>
      <DemoVideo />
      <section className="panel home-limit" aria-labelledby="home-limit-title">
        <h2 id="home-limit-title"><ShieldCheck size={20} /> Giới hạn y khoa & Bảo mật</h2>
        <p><strong>Không lưu video:</strong> Camera được xử lý trên trình duyệt; hãy xin phép nhà trường và phụ huynh trước khi quan sát.</p>
        <p><strong>Không chẩn đoán y tế:</strong> TICare không thay thế đánh giá của bác sĩ. Kết quả chỉ mô tả chuyển động để trao đổi với gia đình.</p>
        <button type="button" className="link-button" onClick={() => go('privacy')}>Quyền riêng tư &amp; đồng thuận <ArrowRight size={15} /></button>
      </section>
    </div>

    <div className="section-row"><div><h2>Hệ sinh thái TICare</h2><p>Quy trình đồng hành toàn diện (6 bước).</p></div></div>
    
    {/* ĐÃ SỬA: Dùng lưới (Grid) để xếp thành 2 hàng x 3 cột. Thêm đổ bóng (box-shadow) để có chiều sâu */}
    <ol className="home-steps" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', padding: 0, margin: '0 0 40px 0' }}>
      {STEPS.map(s => <li key={s.n} style={{ listStyle: 'none', margin: 0 }}>
        <button type="button" className="home-step" onClick={() => nav(s.id)} style={{ 
            width: '100%', 
            height: '100%', 
            boxShadow: '0 4px 10px rgba(0,0,0,0.08)',
            backgroundColor: s.id === 'community' ? '#f0fdfa' : '#fff',
            borderColor: s.id === 'community' ? '#99f6e4' : ''
          }}>
          <span className="home-step-num">{s.n}</span><s.icon size={22} color={s.id === 'community' ? '#0f766e' : undefined} />
          <b style={{ color: s.id === 'community' ? '#115e59' : undefined }}>{s.title}</b>
          <small className="home-step-tool" style={{ color: s.id === 'community' ? '#0d9488' : undefined }}>{s.tool}</small>
          <span className="home-step-desc">{s.desc}</span>
          <span className="home-step-go" style={{ color: s.id === 'community' ? '#0f766e' : undefined }}>Mở <ArrowRight size={14} /></span>
        </button>
      </li>)}
    </ol>

    <div className="home-lower">
      <div className="panel"><div className="panel-title"><h3>Bài viết mới từ cộng đồng</h3><button type="button" className="link-button" onClick={() => go('community')}>Xem tất cả <ArrowRight size={15} /></button></div>
        {posts.slice(0, 3).map(p => <div className="compact-post" key={p.id}><span className="post-category">{p.category}</span><b>{p.title}</b><small>{p.author} · {fmt(p.created_at)}</small></div>)}
      </div>
      <div className="panel tip-panel"><div className="tip-icon"><Heart size={24} /></div><h3>Một lời nhắc nhỏ</h3><p>Không phải mọi chuyển động lặp lại đều là tic. Một công cụ quan sát chỉ có thể hỗ trợ mô tả chuyển động — không thể thay thế đánh giá của chuyên gia.</p><button type="button" className="link-button" onClick={() => go('education')}>Tìm hiểu thêm <ArrowRight size={15} /></button></div>
    </div>
  </>;
}
