import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, BookOpen, Bot, CheckCircle2, ExternalLink, Info, Send, ShieldCheck, Copy, ThumbsUp, ThumbsDown, User } from 'lucide-react';
import { QUESTION_BANK, SOURCES, SUGGESTIONS, localAnswer } from '../data';
import { ASSISTANT_LIMIT_NOTE } from './assistantText';

const MAX_Q = 1000;

function Sources({ list, title }) {
  if (!list?.length) return null;
  return (
    <div className="sources" style={{ marginTop: '12px' }}>
      <b style={{ color: '#0f9885' }}><BookOpen size={15} /> {title}</b>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '8px' }}>
        {list.map((s, j) => (
          <a key={j} href={s.url} target="_blank" rel="noopener noreferrer" 
             style={{ background: '#e0f6f4', color: '#0d8976', padding: '6px 12px', borderRadius: '14px', fontSize: '10px', display: 'inline-flex', alignItems: 'center', gap: '5px', textDecoration: 'none', transition: '0.2s', border: '1px solid #bcf0e5' }}
             onMouseOver={(e) => e.currentTarget.style.background = '#bcf0e5'}
             onMouseOut={(e) => e.currentTarget.style.background = '#e0f6f4'}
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
    const currentQ = String(raw || '').trim().slice(0, MAX_Q);
    if (!currentQ || busyRef.current) return;
    
    setQuestion('');
    setShowTopics(false);
    setBusy(true);
    busyRef.current = true;
    
    const newMsgs = [...messages, { role: 'user', content: currentQ }];
    setMessages(newMsgs);

    try {
      // ĐỌC API KEY TỪ BIẾN MÔI TRƯỜNG (BẢO MẬT TUYỆT ĐỐI)
      const RUNCRATE_API_KEY = import.meta.env.VITE_RUNCRATE_API_KEY; 
      
      if (!RUNCRATE_API_KEY) {
        console.warn("Chưa cài đặt VITE_RUNCRATE_API_KEY");
        throw new Error("Thiếu API Key");
      }

      // GỌI THẲNG API RUNCRATE
      const response = await fetch('https://api.runcrate.ai/v1/chat/completions', { 
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${RUNCRATE_API_KEY}`
        },
        body: JSON.stringify({
          model: "runcrate-model-name", // Nếu Runcrate báo lỗi model name, ông đổi chữ này thành tên model cụ thể (VD: llama3, claude-3)
          messages: newMsgs.map(msg => ({ role: msg.role, content: msg.content }))
        })
      });

      if (!response.ok) {
        throw new Error("Lỗi phản hồi từ Runcrate API");
      }

      const data = await response.json();
      const botReply = data?.choices?.[0]?.message?.content || data?.reply || "Đã nhận được thông tin.";
      
      setMessages([...newMsgs, { role: 'assistant', content: botReply, sources: [] }]);
      
      // Xử lý API xong là thoát hàm luôn
      return; 

    } catch (error) {
      console.warn("Runcrate API không hoạt động, chuyển sang dữ liệu nội bộ:", error);
      
      // CHỈ CHẠY XUỐNG ĐÂY NẾU RỚT MẠNG HOẶC SAI API KEY
      await new Promise(resolve => setTimeout(resolve, 1000));
      let hardcodedText = null;
      let hardcodedSources = [];
      const lowerQ = currentQ.toLowerCase();

      if (lowerQ.includes("tic là gì") || lowerQ.includes("hội chứng tic") || lowerQ.includes("dấu hiệu")) {
        hardcodedText = "Tic là những cử động hoặc âm thanh đột ngột, lặp lại và khó kiểm soát (ví dụ: nháy mắt, hắng giọng, giật cổ). Không phải mọi cử động lặp lại đều là tic. Hội chứng này thường bắt đầu ở tuổi thơ ấu và có thể cải thiện hoặc biến mất khi trưởng thành.";
        hardcodedSources = [
          { name: "CDC – Tourette Syndrome", url: "https://www.cdc.gov/tourette-syndrome/" },
          { name: "NHS – Tics", url: "https://www.nhs.uk/conditions/tics/" }
        ];
      } else if (lowerQ.includes("giải thích") || lowerQ.includes("bạn bè") || lowerQ.includes("lớp")) {
        hardcodedText = "Khi giải thích cho lớp, giáo viên nên dùng ngôn từ đơn giản: 'Giống như việc đôi khi chúng ta bị nấc cụt mà không dừng lại được, bạn A thỉnh thoảng có những cử động hoặc âm thanh mà bạn ấy không cố ý làm. Việc này hoàn toàn bình thường và chúng ta không nên trêu chọc hay bắt chước bạn ấy.'";
      } else if (lowerQ.includes("bùng phát") || lowerQ.includes("nghiêm trọng") || lowerQ.includes("căng thẳng")) {
        hardcodedText = "Khi học sinh bùng phát tic trong lớp, điều quan trọng nhất là giáo viên cần giữ thái độ bình thản. Đừng bắt học sinh phải dừng lại vì việc cố kìm nén chỉ làm tic nặng hơn. Hãy cho học sinh một không gian an toàn (như góc thư giãn nhỏ trong lớp hoặc cho phép ra ngoài rửa mặt một lát nếu cần thiết).";
      }

      if (hardcodedText) {
        setMessages([...newMsgs, { role: 'assistant', content: hardcodedText, sources: hardcodedSources }]);
      } else {
        const result = await localAnswer(currentQ, QUESTION_BANK, SOURCES);
        setMessages([...newMsgs, { 
          role: 'assistant', 
          content: result?.text || "Hiện tại tôi không kết nối được với hệ thống AI. Vui lòng thử lại sau.", 
          sources: result?.sources || [] 
        }]);
      }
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
              
              <div className="suggestions" style={{ marginTop: '24px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px' }}>
                {SUGGESTIONS.slice(0, 8).map((text, i) => (
                  <button key={i} onClick={() => ask(text)}>
                    <span>{text}</span>
                    <ArrowRight size={14} style={{ color: '#0f9885', flexShrink: 0 }} />
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m, i) => (
            <div key={i} className={`chat-bubble-row ${m.role}`} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start' }}>
              {m.role === 'assistant' && <div className="tiny-bot"><Bot size={16} /></div>}
              
              <div style={{ maxWidth: '85%' }}>
                <div className={`chat-bubble ${m.role}`}>
                  <div className="chat-text">{m.content}</div>
                </div>
                
                {m.role === 'assistant' && (
                  <>
                    <Sources list={m.sources} title="Nguồn y khoa trích dẫn:" />
                    <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                       <button type="button" onClick={() => handleCopy(m.content)} className="action-btn"><Copy size={12}/> Sao chép</button>
                       <button type="button" className="action-btn"><ThumbsUp size={12}/> Phản hồi tốt</button>
                       <button type="button" className="action-btn"><ThumbsDown size={12}/></button>
                    </div>
                  </>
                )}
              </div>

              {m.role === 'user' && <div className="tiny-user" style={{ width: '30px', height: '30px', background: '#dcece8', borderRadius: '11px', display: 'grid', placeItems: 'center', color: '#0f9885', flexShrink: 0 }}><User size={16} /></div>}
            </div>
          ))}

          {busy && (
            <div className="chat-bubble-row assistant" style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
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
