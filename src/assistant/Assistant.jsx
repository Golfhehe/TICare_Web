import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, BookOpen, Bot, CheckCircle2, ExternalLink, Info, Send, ShieldCheck, Copy, ThumbsUp, ThumbsDown } from 'lucide-react';
import { QUESTION_BANK, SOURCES, localAnswer } from '../data';
import { ASSISTANT_LIMIT_NOTE } from './assistantText';

const MAX_Q = 1000;

// FIX: Thêm cứng mảng gợi ý vào đây để không bị ô trắng
const SUGGESTIONS = [
  { label: 'TIC là gì? Dấu hiệu nhận biết?', text: 'Hội chứng TIC là gì và làm sao để nhận biết các dấu hiệu trong lớp học?' },
  { label: 'Cách giải thích cho cả lớp', text: 'Làm sao để giải thích cho các bạn học sinh khác về hội chứng TIC của một bạn trong lớp mà không làm bạn ấy tổn thương?' },
  { label: 'Hỗ trợ khi học sinh bùng phát TIC', text: 'Tôi nên làm gì khi học sinh bùng phát TIC nghiêm trọng ngay trong giờ học?' },
  { label: 'Bài giảng hòa nhập', text: 'Gợi ý cho tôi cấu trúc một buổi sinh hoạt lớp về chủ đề tôn trọng sự khác biệt.' }
];

function Sources({ list, title }) {
  if (!list?.length) return null;
  return (
    <div className="sources" style={{ marginTop: '12px' }}>
      <b style={{ color: '#0f9885' }}><BookOpen size={15} /> {title}</b>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '8px' }}>
        {list.map((s, j) => (
          <a key={j} href={s.url} target="_blank" rel="noopener noreferrer" 
             style={{ background: '#e0f6f4', color: '#0d8976', padding: '6px 12px', borderRadius: '14px', fontSize: '10px', display: 'inline-flex', alignItems: 'center', gap: '5px', textDecoration: 'none', transition: '0.2s', border: '1px solid #bcf0e5' }}
          >
            <ExternalLink size={12} /> {s.name || s.title || s.url}
          </a>
        ))}
      </div>
    </div>
  );
}

export default function Assistant({ user, notify, seed = null, onSeedUsed }) {
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState([]);
  const [busy, setBusy] = useState(false);
  const [showTopics, setShowTopics] = useState(true);
  const bottom = useRef(null);
  const busyRef = useRef(false);
  const seedUsed = useRef(null);

  useEffect(() => { bottom.current?.scrollIntoView?.({ behavior: 'smooth' }); }, [messages, busy]);
  
  useEffect(() => {
    if (!seed) { seedUsed.current = null; return; }
    if (typeof seed === 'string' && seedUsed.current !== seed) {
      seedUsed.current = seed;
      setQuestion(seed.slice(0, MAX_Q));
      onSeedUsed?.();
    }
  }, [seed, onSeedUsed]);

  async function ask(raw) {
    const q = String(raw || '').trim().slice(0, MAX_Q);
    if (!q || busyRef.current) return;
    
    setQuestion('');
    setShowTopics(false);
    setBusy(true);
    busyRef.current = true;
    
    const newMsgs = [...messages, { role: 'user', content: q }];
    setMessages(newMsgs);

    try {
      // ===== TÍCH HỢP RUNCRATE API =====
      const RUNCRATE_API_KEY = "rc_live_..."; // Tự điền key của ông vào đây
      
      /*
      const response = await fetch('https://api.runcrate.ai/v1/chat/completions', { 
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${RUNCRATE_API_KEY}`
        },
        body: JSON.stringify({
          model: "runcrate-model-name", 
          messages: newMsgs.map(msg => ({ role: msg.role, content: msg.content }))
        })
      });

      if (!response.ok) throw new Error("Runcrate API Error");
      const data = await response.json();
      const botReply = data?.choices?.[0]?.message?.content || data?.reply || "Đã xử lý xong.";
      
      setMessages([...newMsgs, { role: 'assistant', content: botReply, sources: [] }]);
      */

      // Tạm ném lỗi để web tự dùng Fallback cục bộ
      throw new Error("Chưa bật Runcrate API"); 

    } catch (error) {
      const result = await localAnswer(q, QUESTION_BANK, SOURCES);
      setMessages([...newMsgs, { 
        role: 'assistant', 
        content: result.text || "Hệ thống đang bận, vui lòng thử lại sau.", 
        sources: result.sources || [] 
      }]);
    } finally {
      setBusy(false);
      busyRef.current = false;
    }
  }

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    notify?.("Đã sao chép nội dung");
  };

  return (
    <div className="assistant-shell">
      <div className="chat-main">
        <div className="chat-top">
          <div className="chat-avatar"><Bot size={20} /></div>
          <div><b>Trợ lý TICare</b><small>Tư vấn giáo dục hòa nhập (Thử nghiệm)</small></div>
          <span className="chat-tag"><ShieldCheck size={14} /> AI Tư vấn</span>
        </div>

        <div className="chat-history">
          {showTopics && messages.length === 0 && (
            <div className="chat-welcome">
              <div className="big-bot" style={{ boxShadow: '0 0 24px rgba(15, 152, 133, 0.25)' }}><Bot size={34} /></div>
              <h2>Chào bạn, tôi có thể giúp gì?</h2>
              <p>Tôi là trợ lý AI được thiết kế để hỗ trợ giáo viên hiểu về hội chứng TIC và xây dựng môi trường học đường hòa nhập.</p>
              
              <div className="suggestions" style={{ marginTop: '24px', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
                {SUGGESTIONS.map((s, i) => (
                  <button key={i} onClick={() => ask(s.text)}>
                    <span>{s.label}</span>
                    <ArrowRight size={14} style={{ color: '#0f9885', flexShrink: 0 }} />
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m, i) => (
            <div key={i} className={`chat-bubble-row ${m.role}`}>
              {m.role === 'assistant' && <div className="tiny-bot"><Bot size={16} /></div>}
              <div style={{ maxWidth: '85%' }}>
                <div className={`chat-bubble ${m.role}`}>
                  <div className="chat-text">{m.content}</div>
                </div>
                {m.role === 'assistant' && (
                  <>
                    <Sources list={m.sources} title="Nguồn y khoa trích dẫn:" />
                    <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                       <button onClick={() => handleCopy(m.content)} className="action-btn"><Copy size={12}/> Sao chép</button>
                       <button className="action-btn"><ThumbsUp size={12}/> Phản hồi tốt</button>
                       <button className="action-btn"><ThumbsDown size={12}/></button>
                    </div>
                  </>
                )}
              </div>
            </div>
          ))}

          {busy && (
            <div className="chat-bubble-row assistant">
              <div className="tiny-bot"><Bot size={16} /></div>
              <div className="chat-bubble assistant">
                <div className="typing-indicator">
                  <span className="typing-dot"></span>
                  <span className="typing-dot"></span>
                  <span className="typing-dot"></span>
                </div>
              </div>
            </div>
          )}
          <div ref={bottom} />
        </div>

        <form className="chat-input" onSubmit={e => { e.preventDefault(); ask(question); }}>
          <input value={question} onChange={e => setQuestion(e.target.value)} placeholder="Nhập câu hỏi hoặc tình huống của bạn..." disabled={busy} maxLength={MAX_Q} />
          <button type="submit" className="icon-button" disabled={!question.trim() || busy} style={{ background: question.trim() ? '#0f9885' : 'transparent', color: question.trim() ? 'white' : '#617985', transition: '0.3s' }}>
             <Send size={18} />
          </button>
        </form>
        <div className="chat-disclaimer"><Info size={11} /> {ASSISTANT_LIMIT_NOTE}</div>
      </div>

      <div className="chat-side">
        <div className="panel" style={{ background: '#f5f9f8', border: '1px solid #dcece8' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#0f9885' }}><CheckCircle2 size={16} /> Nguyên tắc Trợ lý AI</h3>
          <div className="principle"><CheckCircle2 size={14} /> Tích hợp dữ liệu từ Runcrate</div>
          <div className="principle"><CheckCircle2 size={14} /> Không lưu trữ dữ liệu cá nhân</div>
          <div className="principle"><CheckCircle2 size={14} /> Trích dẫn nguồn y khoa uy tín</div>
        </div>
      </div>
    </div>
  );
}
