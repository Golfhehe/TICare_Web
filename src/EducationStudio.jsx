import React, { useState } from 'react';
import { BookOpen, WandSparkles, PlaySquare, Bot, AlertTriangle, FileText, ChevronRight } from 'lucide-react';
import './education-studio.css'; // Giữ lại CSS cũ của ông nếu có

export default function EducationStudio({ user, openAuth }) {
  const [activeTab, setActiveTab] = useState('ai_planner');
  
  // States cho AI Planner
  const [topic, setTopic] = useState('');
  const [grade, setGrade] = useState('Lớp 1');
  const [loadingAI, setLoadingAI] = useState(false);
  const [aiOutput, setAiOutput] = useState('');

  // States cho Scratch Embed
  const [scratchId, setScratchId] = useState('');
  const [previewId, setPreviewId] = useState('');

  // Hàm gọi Runcrate API để sinh giáo án
  const generateAILesson = async (e) => {
    e.preventDefault();
    if (!topic.trim()) return;
    setLoadingAI(true);
    setAiOutput('');

    try {
      const RUNCRATE_API_KEY = import.meta.env.VITE_RUNCRATE_API_KEY;
      if (!RUNCRATE_API_KEY) throw new Error("Chưa cấu hình VITE_RUNCRATE_API_KEY");

      const systemPrompt = `Bạn là một chuyên gia tâm lý học đường và chuyên gia thiết kế giáo án giáo dục hòa nhập. 
        Nhiệm vụ: Lên một dàn ý bài giảng ngắn gọn (3-4 phần) cho môn học/chủ đề mà người dùng cung cấp. 
        Đặc biệt: Trong lớp có 1 học sinh mắc hội chứng TIC (hay giật cơ và hắng giọng). 
        Yêu cầu: Đề xuất ít nhất 2 chiến lược cụ thể trong dàn ý để hỗ trợ học sinh TIC không bị áp lực (VD: vị trí ngồi, thời gian time-out xả TIC, hoặc cách giao việc phù hợp). Trình bày rõ ràng bằng Markdown.`;

      const response = await fetch('https://api.runcrate.ai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${RUNCRATE_API_KEY}`
        },
        body: JSON.stringify({
          model: "runcrate-model-name", // Sửa lại đúng tên model của ông
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: `Hãy tạo giáo án cho chủ đề: ${topic}. Áp dụng cho học sinh: ${grade}.` }
          ]
        })
      });

      if (!response.ok) throw new Error("Lỗi kết nối đến máy chủ AI");
      const data = await response.json();
      
      const content = data?.choices?.[0]?.message?.content || data?.reply || "Không có phản hồi từ AI.";
      setAiOutput(content);
    } catch (err) {
      console.error(err);
      setAiOutput("Đã xảy ra lỗi khi tạo giáo án: " + err.message + "\n\nXin lưu ý: Bạn cần khai báo VITE_RUNCRATE_API_KEY trong file .env để sử dụng chức năng này.");
    } finally {
      setLoadingAI(false);
    }
  };

  const handlePreviewScratch = (e) => {
    e.preventDefault();
    // Tách ID từ link nếu người dùng dán cả link
    const match = scratchId.match(/\d+/);
    if (match) {
      setPreviewId(match[0]);
    } else {
      alert("Vui lòng nhập ID dự án Scratch hợp lệ (VD: 1045239082)");
    }
  };

  return (
    <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto', display: 'flex', gap: '24px', height: 'calc(100vh - 100px)' }}>
      
      {/* Sidebar Công cụ */}
      <div style={{ width: '260px', background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <h3 style={{ fontSize: '16px', color: '#1e293b', marginBottom: '16px', padding: '0 8px' }}>Studio Sáng tạo</h3>
        
        <button 
          onClick={() => setActiveTab('ai_planner')}
          style={{ background: activeTab === 'ai_planner' ? '#e0f6f4' : 'transparent', color: activeTab === 'ai_planner' ? '#0f9885' : '#475569', border: 'none', padding: '12px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontWeight: activeTab === 'ai_planner' ? '600' : '400', textAlign: 'left', transition: '0.2s' }}
        >
          <WandSparkles size={18} /> Kế hoạch Bài giảng AI
        </button>
        
        <button 
          onClick={() => setActiveTab('scratch')}
          style={{ background: activeTab === 'scratch' ? '#e0f6f4' : 'transparent', color: activeTab === 'scratch' ? '#0f9885' : '#475569', border: 'none', padding: '12px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontWeight: activeTab === 'scratch' ? '600' : '400', textAlign: 'left', transition: '0.2s' }}
        >
          <PlaySquare size={18} /> Không gian nhúng Scratch
        </button>
      </div>

      {/* Khu vực làm việc chính */}
      <div style={{ flex: 1, background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        
        {/* === TOOL 1: AI LESSON PLANNER === */}
        {activeTab === 'ai_planner' && (
          <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            <div style={{ padding: '20px', borderBottom: '1px solid #e2e8f0', background: '#f8fafc' }}>
              <h2 style={{ fontSize: '20px', margin: '0 0 8px 0', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '8px' }}>
                 <Bot size={24} color="#0f9885"/> Sinh giáo án hòa nhập tự động
              </h2>
              <p style={{ margin: 0, color: '#64748b', fontSize: '14px' }}>Nhập chủ đề bạn muốn dạy, AI sẽ gợi ý cấu trúc bài giảng kèm các chiến lược tinh tế giúp học sinh mắc TIC giảm căng thẳng trong giờ học.</p>
            </div>
            
            <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
              {/* Cột nhập liệu */}
              <div style={{ width: '320px', padding: '20px', borderRight: '1px solid #e2e8f0', background: 'white', overflowY: 'auto' }}>
                <form onSubmit={generateAILesson} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px', color: '#334155' }}>Chủ đề / Bài học</label>
                    <textarea 
                      required
                      value={topic}
                      onChange={e => setTopic(e.target.value)}
                      placeholder="VD: Dạy toán phép nhân, hoặc sinh hoạt lớp chủ đề bảo vệ môi trường..."
                      rows={4}
                      style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', resize: 'vertical', outline: 'none' }}
                    />
                  </div>
                  
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px', color: '#334155' }}>Khối lớp áp dụng</label>
                    <select 
                      value={grade}
                      onChange={e => setGrade(e.target.value)}
                      style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', outline: 'none', background: 'white' }}
                    >
                      <option>Mầm non</option>
                      <option>Lớp 1</option>
                      <option>Lớp 2</option>
                      <option>Lớp 3</option>
                      <option>Khối lớn hơn (Cấp 2, Cấp 3)</option>
                    </select>
                  </div>
                  
                  <button 
                    type="submit" 
                    disabled={loadingAI}
                    style={{ background: '#0f9885', color: 'white', padding: '14px', borderRadius: '8px', border: 'none', fontWeight: '600', cursor: loadingAI ? 'wait' : 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', marginTop: '8px' }}
                  >
                    {loadingAI ? 'AI đang phân tích...' : <><WandSparkles size={18}/> Lên dàn ý ngay</>}
                  </button>
                </form>
              </div>

              {/* Cột hiển thị kết quả */}
              <div style={{ flex: 1, padding: '24px', background: '#f8fafc', overflowY: 'auto' }}>
                {!aiOutput && !loadingAI && (
                  <div style={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', color: '#94a3b8' }}>
                    <FileText size={48} style={{ opacity: 0.3, marginBottom: '16px' }} />
                    <p>Bản phác thảo giáo án của bạn sẽ xuất hiện ở đây.</p>
                  </div>
                )}
                
                {loadingAI && (
                  <div style={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', color: '#0f9885' }}>
                    <div className="typing-indicator" style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
                      <span className="typing-dot" style={{ width: '10px', height: '10px', background: '#0f9885', borderRadius: '50%', animation: 'typingBounce 1.4s infinite ease-in-out both' }}></span>
                      <span className="typing-dot" style={{ width: '10px', height: '10px', background: '#0f9885', borderRadius: '50%', animation: 'typingBounce 1.4s infinite ease-in-out both', animationDelay: '-0.16s' }}></span>
                      <span className="typing-dot" style={{ width: '10px', height: '10px', background: '#0f9885', borderRadius: '50%', animation: 'typingBounce 1.4s infinite ease-in-out both', animationDelay: '-0.32s' }}></span>
                    </div>
                    <p style={{ fontWeight: '500' }}>AI đang biên soạn chiến lược lớp học...</p>
                  </div>
                )}
                
                {aiOutput && !loadingAI && (
                  <div style={{ background: 'white', padding: '32px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px rgba(0,0,0,0.02)' }}>
                    <h3 style={{ margin: '0 0 24px 0', fontSize: '20px', color: '#0f9885', borderBottom: '2px solid #e0f6f4', paddingBottom: '12px' }}>
                      Giáo án Gợi ý từ TICare AI
                    </h3>
                    <div style={{ fontSize: '15px', lineHeight: '1.7', color: '#334155', whiteSpace: 'pre-wrap' }}>
                      {aiOutput}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* === TOOL 2: SCRATCH EMBED === */}
        {activeTab === 'scratch' && (
          <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            <div style={{ padding: '20px', borderBottom: '1px solid #e2e8f0', background: '#f8fafc', display: 'flex', gap: '16px', alignItems: 'center' }}>
              <form onSubmit={handlePreviewScratch} style={{ display: 'flex', gap: '12px', flex: 1 }}>
                <input 
                  type="text" 
                  value={scratchId}
                  onChange={e => setScratchId(e.target.value)}
                  placeholder="Nhập ID dự án Scratch (VD: 1045239082) hoặc dán link dự án..."
                  style={{ flex: 1, padding: '12px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', outline: 'none' }}
                />
                <button type="submit" style={{ background: '#0f9885', color: 'white', border: 'none', padding: '0 24px', borderRadius: '8px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <PlaySquare size={18}/> Chạy thử Project
                </button>
              </form>
            </div>
            
            <div style={{ flex: 1, background: '#e2e8f0', display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '24px' }}>
              {!previewId ? (
                <div style={{ textAlign: 'center', color: '#64748b' }}>
                  <PlaySquare size={64} style={{ opacity: 0.2, margin: '0 auto 16px' }} />
                  <p>Nhập ID dự án Scratch phía trên để xem trước ngay trong Studio.</p>
                  <p style={{ fontSize: '12px' }}>Dự án Scratch của bạn phải được chia sẻ (Shared) công khai.</p>
                </div>
              ) : (
                <iframe 
                  src={`https://scratch.mit.edu/projects/${previewId}/embed`} 
                  allowTransparency="true" 
                  width="485" 
                  height="402" 
                  frameBorder="0" 
                  scrolling="no" 
                  allowFullScreen
                  style={{ boxShadow: '0 10px 25px rgba(0,0,0,0.1)', borderRadius: '12px', background: 'white' }}
                ></iframe>
              )}
            </div>
          </div>
        )}
        
      </div>
    </div>
  );
}
