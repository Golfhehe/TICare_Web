try {
      // ===== TÍCH HỢP RUNCRATE API =====
      const RUNCRATE_API_KEY = "rc_live_1c20839daa6ce3e5f23fd6e65539bd9d1668435a18dae657ca00f4370c8740bd";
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
      return;

      // Ép hệ thống dùng AI nội bộ (Local Fallback) cho đến khi mở khóa đoạn code API ở trên
      throw new Error("Chưa bật Runcrate API"); 

    } catch (error) {
      // Đã sửa lỗi dư dấu ngoặc nhọn ở dòng try...catch
      const currentQ = String(raw || '').trim();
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
          content: result?.text || "Xin lỗi, câu hỏi này nằm ngoài phạm vi dữ liệu giáo dục y khoa hiện tại của tôi.", 
          sources: result?.sources || [] 
        }]);
      }
    } finally {
      setBusy(false);
      busyRef.current = false;
    }
