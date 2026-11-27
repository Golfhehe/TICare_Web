import React, { useEffect, useState } from 'react';
import { ArrowRight, ScanEye, ClipboardList, UsersRound, Bot, GraduationCap, HeartHandshake, BookOpen, Activity, Heart, History, ShieldCheck } from 'lucide-react';
import { supabase } from '../supabase';
import DueBanner from '../action/DueBanner';
import DemoVideo from './DemoVideoBlock';

const fmt = t => new Date(t).toLocaleDateString('vi-VN');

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
        </div>
      </div>
      <div className="hero-art" aria-hidden="true"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="heart-core"><HeartHandshake size={70} strokeWidth={1.4} /></div><div className="floating f1"><BookOpen size={19} /> Kiến thức</div><div className="floating f2"><UsersRound size={19} /> Cộng đồng</div><div className="floating f3"><Activity size={19} /> Công nghệ</div></div>
    </div>

    {user && <DueBanner plans={plans} onOpen={id => nav('action', { openPlanId: id })} />}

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
    
    {/* CSS Grid phân chia 4 cột ở máy tính, các thẻ thừa tự nhảy xuống làm 2 ô ở hàng dưới */}
    <ol className="home-steps" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '20px', padding: 0, margin: '0 0 40px 0' }}>
      {STEPS.map((s, index) => {
        const isCommunity = index === 5; // Vẫn kiểm tra xem có phải ô số 6 (Cộng đồng) không
        return (
        <li key={s.n} style={{ listStyle: 'none', margin: 0 }}>
          <button type="button" className="home-step" onClick={() => nav(s.id)} style={{ 
              width: '100%', 
              height: '100%', 
              boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
              backgroundColor: '#fff', // Mặc định Trắng
              borderColor: '#f3f4f6',  
              transition: 'all 0.2s ease',
              textAlign: 'left'
            }}
            onMouseOver={(e) => {
              if (isCommunity) {
                // Rê chuột vào ô Cộng đồng: Đổi nền xanh nhạt, chữ và viền xanh đậm
                e.currentTarget.style.backgroundColor = '#f0fdfa';
                e.currentTarget.style.borderColor = '#99f6e4';
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.08)';
              } else {
                // Rê chuột vào ô thường: Chỉ nhích lên và đổ bóng
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.08)';
              }
            }}
            onMouseOut={(e) => {
               // Bỏ chuột ra: Trả về nguyên trạng nền Trắng
               e.currentTarget.style.backgroundColor = '#fff';
               e.currentTarget.style.borderColor = '#f3f4f6';
               e.currentTarget.style.transform = 'translateY(0)';
               e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.04)';
            }}
            >
            <span className="home-step-num">{s.n}</span>
            <s.icon size={22} style={{ color: '#0f766e' }} />
            <b style={{ color: '#111827' }}>{s.title}</b>
            <small className="home-step-tool" style={{ color: '#0f766e' }}>{s.tool}</small>
            <span className="home-step-desc" style={{ color: '#4b5563' }}>{s.desc}</span>
            <span className="home-step-go" style={{ color: '#0f766e' }}>Mở <ArrowRight size={14} /></span>
          </button>
        </li>
      )})}
    </ol>

    <div className="home-lower">
      <div className="panel"><div className="panel-title"><h3>Bài viết mới từ cộng đồng</h3><button type="button" className="link-button" onClick={() => go('community')}>Xem tất cả <ArrowRight size={15} /></button></div>
        {posts.slice(0, 3).map(p => <div className="compact-post" key={p.id}><span className="post-category">{p.category}</span><b>{p.title}</b><small>{p.author} · {fmt(p.created_at)}</small></div>)}
      </div>
      <div className="panel tip-panel"><div className="tip-icon"><Heart size={24} /></div><h3>Một lời nhắc nhỏ</h3><p>Không phải mọi chuyển động lặp lại đều là tic. Một công cụ quan sát chỉ có thể hỗ trợ mô tả chuyển động — không thể thay thế đánh giá của chuyên gia.</p><button type="button" className="link-button" onClick={() => go('education')}>Tìm hiểu thêm <ArrowRight size={15} /></button></div>
    </div>
  </>;
}
