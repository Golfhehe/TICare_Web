import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, BookOpen, Bot, CheckCircle2, ExternalLink, Info, Send, ShieldCheck, Copy, ThumbsUp, ThumbsDown, User, ChevronDown } from 'lucide-react';
import { ASSISTANT_LIMIT_NOTE } from './assistantText';

const MAX_Q = 1000;

// ============================================================================
// 1. SIÊU KHO DỮ LIỆU OFFLINE: 50 CÂU HỎI CHUYÊN SÂU CHUẨN Y KHOA (CDC & NHS)
// ============================================================================
const LOCAL_DB = [
  // --- HẠNG MỤC 1: KIẾN THỨC NỀN TẢNG (7 Câu) ---
  {
    keywords: ["tic là gì", "bệnh tic", "hội chứng tic", "định nghĩa tic", "tic la gi"],
    text: "Hội chứng TIC là các cử động hoặc âm thanh đột ngột, lặp lại, không có nhịp điệu. Theo NHS, người bệnh hầu như không thể kiểm soát chúng chủ động (như cảm giác cố nhịn hắt hơi). TIC không phải thói quen xấu, không do cố ý, không ảnh hưởng đến trí thông minh. Khởi phát thường từ 5-7 tuổi.",
    sources: [{ name: "NHS - Tics", url: "https://www.nhs.uk/conditions/tics/" }]
  },
  {
    keywords: ["tourette", "khác nhau giữa tic và tourette", "hội chứng tourette"],
    text: "Theo CDC, Tourette (TS) là dạng rối loạn TIC toàn diện nhất. Để chẩn đoán Tourette, trẻ phải có CẢ TIC vận động (nhiều loại) VÀ TIC âm thanh (ít nhất 1 loại), kéo dài liên tục trên 1 năm trước 18 tuổi. Nếu chỉ có cử động hoặc chỉ có âm thanh, đó là Rối loạn TIC mạn tính.",
    sources: [{ name: "CDC - Tourette Syndrome", url: "https://www.cdc.gov/tourette-syndrome/" }]
  },
  {
    keywords: ["nguyên nhân", "tại sao bị", "lý do bị tic", "di truyền", "bẩm sinh"],
    text: "Nguyên nhân chính xác chưa được khẳng định, nhưng CDC chỉ ra sự kết hợp của Di truyền (nguy cơ cao nếu cha mẹ mắc) và Sinh học (mất cân bằng Dopamine, Serotonin ở não bộ). Căng thẳng, chơi game không sinh ra bệnh, mà chỉ là yếu tố kích hoạt triệu chứng nặng hơn.",
    sources: [{ name: "CDC - Risk Factors", url: "https://www.cdc.gov/tourette-syndrome/causes/" }]
  },
  {
    keywords: ["có lây không", "lây nhiễm", "tiếp xúc", "lây bệnh"],
    text: "TIC LÀ BỆNH LÝ THẦN KINH, TUYỆT ĐỐI KHÔNG LÂY NHIỄM. Tuy nhiên, có hiện tượng 'Echopraxia' (ám thị bắt chước) ở lứa tuổi học đường khiến trẻ khác vô thức lặp lại, nhưng nó sẽ tự hết. Cần giải thích rõ để tránh sự xa lánh.",
    sources: []
  },
  {
    keywords: ["chữa khỏi", "trị hết", "có hết không", "tự khỏi"],
    text: "Theo NHS, khoảng 70-80% bệnh nhân TIC sẽ tự thuyên giảm đáng kể hoặc biến mất hoàn toàn khi bước vào tuổi trưởng thành (sau 18 tuổi). Bệnh không có thuốc chữa đứt điểm, mà tập trung vào việc quản lý triệu chứng và kiểm soát tâm lý.",
    sources: [{ name: "NHS - Tics Treatment", url: "https://www.nhs.uk/conditions/tics/treatment/" }]
  },
  {
    keywords: ["tiền triệu", "cảm giác trước khi bị", "premonitory urge"],
    text: "Cảm giác tiền triệu (Premonitory Urge) là cảm giác ngứa ngáy, bứt rứt, căng tức ở một nhóm cơ (như cộm ở mắt, ngứa ở họng) trước khi TIC xảy ra. Khi thực hiện động tác TIC, sự thôi thúc này được giải phóng, mang lại cảm giác dễ chịu tạm thời.",
    sources: []
  },
  {
    keywords: ["khám ở đâu", "đi khám", "bác sĩ nào", "bệnh viện nào"],
    text: "Nên đưa trẻ đến Khoa Thần kinh Nhi hoặc Tâm lý/Tâm thần Nhi tại các Bệnh viện Nhi tuyến Trung ương. Tránh tự ý cho trẻ uống thuốc cam, thuốc bắc không rõ nguồn gốc vì có thể gây ngộ độc thần kinh.",
    sources: []
  },

  // --- HẠNG MỤC 2: PHÂN LOẠI - TIC VẬN ĐỘNG (MOTOR TICS) (7 Câu) ---
  {
    keywords: ["tic vận động", "tic van dong", "motor tics"],
    text: "TIC vận động (Motor Tics) là các chuyển động cơ thể không tự chủ. Nó được chia thành 2 mức độ: Đơn giản (liên quan đến số ít cơ bắp, diễn ra chớp nhoáng như nháy mắt, nhún vai) và Phức tạp (chuỗi hành động phối hợp nhiều cơ như nhảy, xoay người, chạm vào đồ vật).",
    sources: []
  },
  {
    keywords: ["nháy mắt", "chớp mắt", "giật mắt", "nhay mat"],
    text: "Nháy mắt mạnh/chớp mắt liên tục là dạng TIC vận động đơn giản phổ biến nhất. Rất dễ bị nhầm với khô mắt, cận thị. Nếu đi khám mắt nhỏ thuốc không đỡ, kèm theo nhăn mũi, giật mép thì 90% là TIC. Giáo viên tuyệt đối không nhắc 'nhìn cẩn thận vào'.",
    sources: []
  },
  {
    keywords: ["nhăn mặt", "giật mép", "chu môi", "chun mũi"],
    text: "Các TIC cơ mặt thường xuất hiện theo cụm. Trẻ có thể chu môi, nhăn trán, chun mũi liên tục. Khi thấy trẻ có biểu hiện này lúc làm bài kiểm tra, hãy hiểu rằng hệ thần kinh của trẻ đang bị căng thẳng, thay vì nghĩ trẻ đang làm nũng hay thiếu nghiêm túc.",
    sources: []
  },
  {
    keywords: ["nhún vai", "giật cổ", "lắc đầu"],
    text: "Giật gập cổ hoặc nhún vai là TIC đơn giản nhưng có thể gây đau đớn thể xác (đau cơ, thoái hóa đốt sống cổ ở trẻ). Khi trẻ giật cổ mạnh ở lớp, giáo viên nên cho trẻ 5 phút ra ngoài vươn vai thư giãn để tránh tổn thương cơ xương khớp.",
    sources: []
  },
  {
    keywords: ["tic vận động phức tạp", "nhảy bật", "xoay người"],
    text: "TIC vận động phức tạp trông giống như một hành động có chủ đích. Trẻ có thể đột ngột nhảy bật lên, xoay tròn, chạm vào bàn ghế hoặc người khác theo một số lần nhất định. Giáo viên cần kiên nhẫn và tạo không gian an toàn xung quanh chỗ ngồi của trẻ.",
    sources: []
  },
  {
    keywords: ["bắt chước hành động", "echopraxia"],
    text: "Echopraxia là dạng TIC vận động phức tạp mà người bệnh vô thức bắt chước chuyển động của người khác (nhìn thấy ai gãi đầu, vuốt tóc, trẻ sẽ làm y hệt). Cần giải thích cho lớp hiểu đây là bệnh lý, không phải trẻ đang cố ý trêu tức bạn.",
    sources: []
  },
  {
    keywords: ["cử chỉ thô tục", "copropraxia", "ngón tay giữa"],
    text: "Copropraxia là cực kỳ hiếm, trong đó trẻ vô thức thực hiện các cử chỉ thô tục (như giơ ngón tay giữa) mà không hề có ác ý. Giáo viên cần hiểu rõ hội chứng này để không kỷ luật oan học sinh, đồng thời bảo vệ trẻ khỏi sự hiểu lầm của bạn bè.",
    sources: []
  },

  // --- HẠNG MỤC 3: PHÂN LOẠI - TIC ÂM THANH (VOCAL TICS) (7 Câu) ---
  {
    keywords: ["tic âm thanh", "tic am thanh", "vocal tics"],
    text: "TIC âm thanh (Vocal Tics) liên quan đến việc phát ra âm thanh từ mũi, họng hoặc dây thanh quản. Tương tự TIC vận động, nó chia làm Đơn giản (âm thanh vô nghĩa như ho, hắng giọng) và Phức tạp (từ ngữ, câu nói hoàn chỉnh, nhại lời).",
    sources: []
  },
  {
    keywords: ["hắng giọng", "ho khan", "khụt khịt", "tặc lưỡi"],
    text: "Ho khan, hắng giọng, khụt khịt mũi là dạng TIC âm thanh đơn giản dễ bị chẩn đoán nhầm thành viêm họng hạt, viêm xoang. Điểm đặc biệt: âm thanh này sẽ biến mất hoàn toàn khi trẻ ngủ say. Trong lớp, giáo viên hãy coi đó là 'âm thanh nền' bình thường.",
    sources: []
  },
  {
    keywords: ["lẩm bẩm", "tiếng động vật", "rên rỉ"],
    text: "Trẻ có thể lẩm bẩm trong họng, phát ra tiếng tặc lưỡi, tiếng xịt hoặc thậm chí tiếng kêu như động vật (sủa, gầm gừ nhẹ). Âm thanh này có thể gây xao nhãng trong giờ học yên tĩnh. Xếp trẻ ngồi xa trung tâm lớp sẽ giúp phân tán tiếng ồn.",
    sources: []
  },
  {
    keywords: ["nhại lời người khác", "echolalia"],
    text: "Echolalia là hiện tượng vô thức nhại lại từ hoặc câu cuối cùng mà người khác vừa nói (Ví dụ: Cô giáo nói 'Mở sách ra', trẻ lập tức lặp lại 'mở sách ra'). Đây là dạng TIC phức tạp, giáo viên không nên cho rằng trẻ đang nhại để trêu ngươi mình.",
    sources: []
  },
  {
    keywords: ["lặp lại lời chính mình", "palilalia"],
    text: "Palilalia là hiện tượng trẻ lặp lại từ hoặc câu cuối cùng mà chính mình vừa nói ra, thường lặp lại với âm lượng nhỏ dần (Ví dụ: 'Con thưa cô... thưa cô... cô'). Hãy kiên nhẫn đợi trẻ nói xong, không nên cắt ngang lời trẻ.",
    sources: []
  },
  {
    keywords: ["văng tục", "chửi bậy", "coprolalia", "nói bậy"],
    text: "Theo Tourette.org, Coprolalia (văng tục vô thức) chỉ xuất hiện ở khoảng 10% bệnh nhân Tourette. Trẻ bộc phát những từ ngữ chửi rủa, thô tục không kiểm soát, không đúng ngữ cảnh và cảm thấy rất xấu hổ ngay sau đó. Cần sự can thiệp tâm lý mạnh mẽ để bảo vệ trẻ khỏi sự tẩy chay.",
    sources: [{ name: "Tourette.org - Coprolalia", url: "https://tourette.org/resource/understanding-coprolalia/" }]
  },
  {
    keywords: ["hét lớn", "la hét", "phát âm to"],
    text: "Một số trẻ có TIC âm thanh là tự nhiên hét lên một tiếng hoặc thay đổi âm lượng nói đột ngột. Nếu điều này xảy ra trong phòng thi hoặc giờ kiểm tra, nên bố trí cho trẻ một phòng thi riêng biệt để không ảnh hưởng tâm lý tập thể.",
    sources: []
  },

  // --- HẠNG MỤC 4: BỆNH ĐỒNG MẮC & CHẨN ĐOÁN (6 Câu) ---
  {
    keywords: ["bệnh đồng mắc", "co-occurring", "kèm theo"],
    text: "Theo CDC, 86% trẻ mắc Tourette có ít nhất một rối loạn tâm lý/hành vi đi kèm. Các bệnh đồng mắc phổ biến nhất là Tăng động giảm chú ý (ADHD), Ám ảnh cưỡng chế (OCD), Rối loạn lo âu, và Khó khăn trong học tập (Learning disabilities). Đôi khi bệnh đồng mắc còn gây hại hơn cả bản thân TIC.",
    sources: [{ name: "CDC - Co-occurring Conditions", url: "https://www.cdc.gov/tourette-syndrome/about/co-occurring-conditions.html" }]
  },
  {
    keywords: ["tăng động", "adhd", "kém tập trung", "lăng xăng"],
    text: "Hơn 60% trẻ Tourette bị kèm ADHD (Tăng động giảm chú ý). Trẻ không chỉ bị giật cơ mà còn cực kỳ hiếu động, khó ngồi yên, xao nhãng. Giáo viên nên chia nhỏ nhiệm vụ học tập, cho phép trẻ được đứng dậy làm việc vặt (phát vở) để giải phóng năng lượng thay vì bắt ngồi yên.",
    sources: []
  },
  {
    keywords: ["ocd", "ám ảnh cưỡng chế", "sạch sẽ quá", "lặp đi lặp lại"],
    text: "Rất nhiều trẻ TIC mắc kèm OCD (Ám ảnh cưỡng chế). Ví dụ: Trẻ phải dùng tẩy gôm sạch đến rách giấy, xếp bút thước phải thẳng tắp, hoặc rửa tay liên tục. Giáo viên cần hiểu đó là 'cầu toàn bệnh lý', hãy kiên nhẫn khi trẻ làm bài thi chậm do mải tẩy xóa.",
    sources: []
  },
  {
    keywords: ["tự kỷ", "autism", "rập khuôn", "phân biệt tự kỷ"],
    text: "Phân biệt TIC và các hành vi rập khuôn của Tự kỷ (ASD): Hành vi tự kỷ thường có nhịp điệu (vẫy tay, lắc người), bắt đầu trước 3 tuổi, đi kèm khiếm khuyết nặng về giao tiếp bằng mắt và xã hội. Còn trẻ mắc TIC vẫn trò chuyện, kết bạn, giao tiếp mắt và tư duy bình thường.",
    sources: []
  },
  {
    keywords: ["lo âu", "trầm cảm", "rối loạn lo âu"],
    text: "Rối loạn lo âu cực kỳ phổ biến ở trẻ TIC do luôn lo sợ người khác nhìn mình. Lo âu làm tăng Cortisol, khiến TIC bùng phát, tạo thành vòng lặp ác tính: Lo âu -> TIC nặng -> Lại càng lo âu. Việc tạo không gian an toàn ở lớp là cách bẻ gãy vòng lặp này.",
    sources: []
  },
  {
    keywords: ["khó khăn học tập", "chữ xấu", "learning disabilities"],
    text: "TIC vận động ở tay, cổ hoặc mắt ảnh hưởng trực tiếp đến khả năng đọc, viết. Trẻ thường có nét chữ xấu, hay viết sai, đọc nhảy dòng. Giáo viên có thể hỗ trợ bằng cách cho trẻ dùng máy tính gõ phím, giảm lượng bài tập viết tay, hoặc in giấy thi chữ to.",
    sources: []
  },

  // --- HẠNG MỤC 5: XỬ LÝ TÌNH HUỐNG LỚP HỌC (CHUẨN GIÁO DỤC) (9 Câu) ---
  {
    keywords: ["đang giảng bài", "bùng phát trong lớp", "ngắt lời", "gây ồn"],
    text: "Chiến thuật 'Phớt lờ có chủ đích' (Active Ignoring) từ NHS: Không dừng bài giảng, không nhìn chằm chằm, KHÔNG bảo trẻ 'cố nhịn đi'. Việc ép trẻ kìm nén giống như nén lò xo, TIC sẽ bật ra mạnh gấp đôi. Nếu trẻ quá mỏi mệt, khéo léo nhờ trẻ bê sách xuống phòng y tế để trẻ có cơ hội xả TIC.",
    sources: [{ name: "NHS - Advice for Teachers", url: "https://www.nhs.uk/conditions/tics/" }]
  },
  {
    keywords: ["xếp chỗ ngồi", "ngồi đâu", "bố trí bàn ghế"],
    text: "Nguyên tắc Khuất tầm nhìn: KHÔNG xếp trẻ ngồi bàn đầu hoặc giữa lớp vì áp lực từ ánh mắt phía sau rất lớn. Xếp trẻ ngồi dọc mép tường, bàn số 3 hoặc 4. Ưu tiên gần cửa ra vào để trẻ có thể nhanh chóng lẻn ra ngoài khi cơn TIC tới mức đỉnh điểm.",
    sources: []
  },
  {
    keywords: ["giải thích cho bạn bè", "nói với lớp", "giáo dục lớp"],
    text: "Đồng thuận với gia đình trước khi nói với lớp. Giải thích đơn giản: 'Não bộ của bạn A thỉnh thoảng phát nhầm tín hiệu điện, khiến cơ thể bạn tự cử động giống như nấc cụt. Điều này không lây nhiễm, không phải bạn cố ý. Chúng ta hãy tôn trọng bạn và không bắt chước nhé'.",
    sources: []
  },
  {
    keywords: ["bạn bè bắt chước", "bạn bè trêu", "trêu chọc", "nhại lại"],
    text: "Bắt chước hành vi TIC là một dạng bạo lực học đường (Bullying). Theo CDC, giáo viên phải can thiệp ngay: Gọi riêng học sinh trêu chọc ra, giải thích tính nghiêm trọng của bệnh lý, yêu cầu xin lỗi. Không xử lý công khai trước lớp để tránh làm nạn nhân thêm bối rối.",
    sources: [{ name: "CDC - Bullying & Tourette", url: "https://www.cdc.gov/tourette-syndrome/bullying/" }]
  },
  {
    keywords: ["bài kiểm tra", "thi cử", "áp lực thi"],
    text: "Áp lực thi cử làm TIC bùng nổ. Các quyền ưu tiên (Accommodations) nên có: Tăng thêm 25-50% thời gian làm bài, thi ở phòng riêng biệt để trẻ thoải mái xả âm thanh, cho phép thi vấn đáp hoặc đánh máy nếu TIC ở tay quá nặng (dựa trên hướng dẫn IEP/504 Plan của Mỹ).",
    sources: []
  },
  {
    keywords: ["góc an toàn", "phòng y tế", "time out", "xả tic", "thỏa thuận ngầm"],
    text: "Thiết lập 'Mật hiệu rút lui': Giáo viên và trẻ quy ước một tín hiệu (vd: để thẻ đỏ lên bàn). Khi giáo viên gật đầu, trẻ tự hiểu được phép ra ngoài hành lang hoặc nhà vệ sinh 5 phút để 'xả' các xung động đang căng cứng, sau đó quay lại học bình thường.",
    sources: []
  },
  {
    keywords: ["kỷ luật", "phạt", "trừ điểm", "chống đối"],
    text: "Tuyệt đối không phạt hay trừ điểm thi đua vì triệu chứng TIC (dù nó gây ồn). Tuy nhiên, nếu trẻ vin vào lý do bị bệnh để đánh bạn, chửi bậy cố ý, hay không làm bài tập, giáo viên VẪN PHẢI kỷ luật nghiêm minh dựa trên nội quy. Cần phân biệt rõ TIC và hành vi chống đối.",
    sources: []
  },
  {
    keywords: ["ngủ trưa", "bán trú", "giờ ngủ"],
    text: "TIC âm thanh làm ảnh hưởng giờ ngủ trưa tập thể. Xếp trẻ nằm góc khuất, giải thích cho các học sinh xung quanh. Trẻ TIC khó vào giấc, có thể cho trẻ đeo tai nghe nhạc không lời, hoặc xoa bóp nhẹ vùng vai gáy để làm dịu hệ thần kinh.",
    sources: []
  },
  {
    keywords: ["dã ngoại", "ngoại khóa", "đi chơi", "phấn khích"],
    text: "Sự phấn khích tột độ khi đi dã ngoại cũng kích hoạt TIC mạnh không kém sự lo âu. Phân công trẻ vào nhóm có các bạn thân thiết. Khi thấy trẻ TIC liên tục vì quá vui, hãy gọi trẻ ra chỗ mát, uống nước mát và yêu cầu hít thở chậm để hạ nhiệt thần kinh.",
    sources: []
  },

  // --- HẠNG MỤC 6: TƯ VẤN PHỤ HUYNH & TÂM LÝ (7 Câu) ---
  {
    keywords: ["nói chuyện với phụ huynh", "tư vấn phụ huynh"],
    text: "Chiến thuật tư vấn: 1. Chọn chỗ riêng tư. 2. Khen ngợi ưu điểm của trẻ. 3. Chia sẻ khách quan: 'Gần đây cô thấy con nháy mắt/hắng giọng liên tục, có vẻ con đang quá tải'. 4. Gợi ý đi khám Thần kinh Nhi thay vì dùng từ 'bệnh tâm thần'. 5. Cam kết đồng hành cùng gia đình.",
    sources: []
  },
  {
    keywords: ["phụ huynh mắng con", "đánh con vì tic"],
    text: "Giải thích cho phụ huynh: 'Đánh mắng lúc này giống như đánh một người đang bị nấc cụt. Càng bị mắng, não bộ con càng sợ hãi, hormone stress tăng vọt khiến bệnh nặng thêm và không thể kiểm soát. Xin anh chị hãy bao dung và ôm con thay vì đòn roi'.",
    sources: []
  },
  {
    keywords: ["tự ti", "trầm cảm", "xấu hổ", "bạn bè xa lánh"],
    text: "Tổn thương tâm lý lớn hơn thể xác. Giáo viên cần: Khen ngợi công khai điểm mạnh của trẻ, phân công làm nhóm trưởng những môn trẻ giỏi để tăng uy tín. Dạy trẻ cách tự vệ bằng sự hài hước: 'Não tớ lâu lâu nhiễu sóng tí thôi', để tước đi vũ khí của những kẻ trêu chọc.",
    sources: []
  },
  {
    keywords: ["tuổi dậy thì", "dậy thì", "thay đổi tâm sinh lý"],
    text: "Tuổi dậy thì (11-15 tuổi) thường là Đỉnh điểm Tồi tệ nhất của hội chứng TIC do rối loạn hormone sinh dục và áp lực thi chuyển cấp. Triệu chứng thay đổi liên tục. Gia đình và nhà trường cần chuẩn bị sẵn tâm lý bao dung tối đa. Sau giai đoạn giông bão này, bệnh sẽ thuyên giảm.",
    sources: []
  },
  {
    keywords: ["giáo viên kiệt sức", "burnout", "mệt mỏi"],
    text: "Dạy trẻ TIC/ADHD đòi hỏi rất nhiều năng lượng, giáo viên dễ bị kiệt sức (Burnout). Hãy nhớ: Bạn không cần chữa khỏi bệnh cho trẻ, bạn chỉ cần tạo môi trường an toàn. Phối hợp chặt với chuyên viên tâm lý học trường và chia sẻ gánh nặng với phụ huynh.",
    sources: []
  },
  {
    keywords: ["cbit", "liệu pháp", "điều trị hành vi", "đảo ngược thói quen"],
    text: "CBIT (Can thiệp Hành vi Toàn diện) được CDC và Tourette.org khuyến nghị là tiêu chuẩn vàng. Trẻ học cách nhận biết cảm giác tiền triệu, và thực hiện một 'Phản ứng cạnh tranh' (VD: sắp giật vai thì gồng cứng tay ép sát mạn sườn trong 1 phút) để khóa cơn TIC lại.",
    sources: [{ name: "CDC - Treatment (CBIT)", url: "https://www.cdc.gov/tourette-syndrome/treatment/" }]
  },
  {
    keywords: ["thuốc", "uống thuốc", "tác dụng phụ", "buồn ngủ"],
    text: "Nếu trẻ uống thuốc thần kinh (như Haloperidol, Aripiprazole) theo chỉ định, tác dụng phụ phổ biến là lờ đờ, buồn ngủ vật vã vào ban ngày, tăng cân. Giáo viên hãy thông cảm nếu trẻ hay gục xuống bàn, nhắc trẻ uống nước, và báo với phụ huynh nếu tác dụng phụ quá nặng.",
    sources: []
  },

  // --- HẠNG MỤC 7: DINH DƯỠNG & SINH HOẠT LỐI SỐNG (7 Câu) ---
  {
    keywords: ["chơi game", "điện thoại", "thiết bị điện tử", "xem tivi", "ipad"],
    text: "Màn hình điện tử là KẺ THÙ SỐ 1. Ánh sáng xanh và hình ảnh nhanh (Tiktok, Game) đẩy hệ thần kinh vào trạng thái kích thích quá độ. Sau khi tắt máy, thần kinh bị quá tải sẽ 'xả' thành cơn TIC dữ dội. Cần giới hạn dưới 1h/ngày, cấm dùng điện thoại 2 tiếng trước giờ ngủ.",
    sources: []
  },
  {
    keywords: ["thể thao", "vận động", "thể dục", "hoạt động thể chất"],
    text: "Thể thao là liệu pháp vàng. Khi chơi (bơi lội, đạp xe), não vào trạng thái tập trung (Flow state), xung động TIC bị khóa lại và gần như biến mất. Tuy nhiên, nên tránh các môn đối kháng, ăn thua thi đấu khốc liệt vì áp lực thắng thua sẽ kích hoạt TIC.",
    sources: []
  },
  {
    keywords: ["chơi nhạc cụ", "âm nhạc", "vẽ tranh", "nghệ thuật"],
    text: "Rất nhiều nghệ sĩ mắc Tourette (như Billie Eilish) chia sẻ rằng TIC biến mất hoàn toàn khi họ hát hoặc chơi đàn. Nghệ thuật giúp giải phóng cảm xúc và tăng sự tự tin. Khuyến khích học sinh tham gia đội văn nghệ, câu lạc bộ vẽ của trường.",
    sources: []
  },
  {
    keywords: ["dinh dưỡng", "ăn gì", "kiêng gì", "đồ ăn", "thức uống"],
    text: "CẦN KIÊNG: Caffeine (trà sữa matcha, cà phê, bò húc, socola đen) vì nó kích thích thần kinh rất mạnh. Tránh đồ ăn nhiều đường tinh luyện. NÊN ĂN: Magie (chuối, bơ, hạt) giúp giãn cơ giảm giật; Omega-3 (Cá hồi, óc chó) tốt cho tế bào não.",
    sources: []
  },
  {
    keywords: ["ngủ", "mất ngủ", "giấc ngủ"],
    text: "Giấc ngủ là liều thuốc phục hồi não bộ. Trẻ TIC ngủ thiếu giấc sẽ khiến bệnh bùng phát cực nặng vào hôm sau. Cần thói quen: Ngủ cùng 1 giờ mỗi đêm, phòng tối mát, ngâm chân nước ấm hoặc thiền 15 phút trước khi ngủ để xoa dịu hệ thần kinh.",
    sources: []
  },
  {
    keywords: ["kỹ năng hít thở", "thư giãn", "hít thở sâu", "yoga"],
    text: "Thở sâu cơ hoành là bài tập ức chế thần kinh giao cảm tuyệt vời. Giáo viên có thể hướng dẫn cả lớp bài tập 'Thở hộp' 1 phút trước giờ học: Hít vào 4s - Giữ 4s - Thở ra 4s - Giữ 4s. Việc này giúp hạ nhiệt căng thẳng cho trẻ TIC và cả lớp.",
    sources: []
  },
  {
    keywords: ["quyền lợi giáo dục", "iep", "504 plan", "giáo dục đặc biệt"],
    text: "Tại Mỹ, trẻ Tourette được bảo vệ theo Kế hoạch 504 hoặc IEP (Chương trình Giáo dục Cá nhân hóa), cho phép trẻ có quyền thi phòng riêng, không bị trừ điểm vì chữ viết xấu, được phép rời lớp xả TIC. Tại VN, giáo viên có thể chủ động linh hoạt áp dụng các quyền lợi này.",
    sources: [{ name: "CDC - Education for Tourette", url: "https://www.cdc.gov/tourette-syndrome/education/" }]
  }
];

// ============================================================================
// 2. DANH SÁCH DROPDOWN PHÂN LỚP ĐẸP MẮT (7 HẠNG MỤC BÁM SÁT 50 CÂU HỎI)
// ============================================================================
const SUGGEST_CATEGORIES = [
  {
    category: "Kiến thức Nền tảng",
    questions: [
      "Hội chứng TIC là gì?",
      "Khác nhau giữa TIC và Tourette?",
      "Nguyên nhân tại sao trẻ bị TIC?",
      "Bệnh TIC có tự chữa khỏi được không?",
      "Nên đưa trẻ đi khám ở đâu?"
    ]
  },
  {
    category: "Phân loại: Vận động & Âm thanh",
    questions: [
      "TIC Vận động là gì?",
      "Tật nháy mắt, giật cơ mặt liên tục?",
      "Bắt chước hành động người khác (Echopraxia)?",
      "TIC Âm thanh là gì?",
      "Tiếng hắng giọng, khụt khịt, ho khan?",
      "Hiện tượng văng tục vô thức (Coprolalia)?"
    ]
  },
  {
    category: "Chẩn đoán & Bệnh đồng mắc",
    questions: [
      "Sự kết hợp giữa TIC và Tăng động (ADHD)",
      "TIC và Rối loạn ám ảnh cưỡng chế (OCD)?",
      "Làm sao phân biệt TIC và Tự kỷ?",
      "Rối loạn lo âu và khó khăn học tập?"
    ]
  },
  {
    category: "Xử lý Tình huống Lớp học",
    questions: [
      "Làm gì khi học sinh bùng phát TIC giữa giờ?",
      "Nên xếp chỗ ngồi cho học sinh TIC như thế nào?",
      "Cách giải thích cho lớp để bạn không bị trêu?",
      "Có nên phạt, trừ điểm thi đua khi trẻ gây ồn?",
      "Cách hỗ trợ học sinh khi làm bài thi cử?",
      "Quy tắc thiết lập 'Góc an toàn / Mật hiệu rút lui'"
    ]
  },
  {
    category: "Tư vấn Phụ huynh & Tâm lý",
    questions: [
      "Kỹ năng trao đổi khéo léo với phụ huynh?",
      "Làm gì khi phụ huynh đánh mắng con vì TIC?",
      "Trẻ tự ti, mặc cảm vì bệnh TIC thì làm sao?",
      "Tuổi dậy thì ảnh hưởng đến bệnh TIC ra sao?",
      "Liệu pháp hành vi CBIT là gì?"
    ]
  },
  {
    category: "Sinh hoạt, Dinh dưỡng & Môi trường",
    questions: [
      "Lạm dụng điện thoại, chơi game ảnh hưởng thế nào?",
      "Chế độ dinh dưỡng (caffeine, đường) nên tránh?",
      "Trẻ bị TIC có nên tham gia thể thao không?",
      "Giấc ngủ quan trọng thế nào với bệnh TIC?",
      "Làm gì khi trẻ tham gia dã ngoại, ngoại khóa?"
    ]
  }
];

// Danh sách gợi ý ngoài màn hình chờ
const WELCOME_SUGGESTIONS = [
  "Khái niệm và Nguyên nhân",
  "TIC Vận động (Nháy mắt, giật cổ)",
  "TIC Âm thanh (Hắng giọng, văng tục)",
  "Xử lý khi bùng phát ở lớp học",
  "Cách bố trí chỗ ngồi và Thi cử",
  "Tư vấn Phụ huynh & Tâm lý"
];

// Thuật toán tìm kiếm chống lỗi tiếng Việt (Tìm theo cả có dấu và không dấu)
function findAnswer(query) {
  const q = query.toLowerCase().trim();
  
  const removeVietnameseTones = (str) => {
    return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
  };
  
  const qNoTone = removeVietnameseTones(q);

  let match = LOCAL_DB.find(item => {
    return item.keywords.some(kw => {
      const kwNoTone = removeVietnameseTones(kw.toLowerCase());
      return q.includes(kw) || qNoTone.includes(kwNoTone);
    });
  });

  if (match) {
    return { text: match.text, sources: match.sources || [] };
  } else {
    return {
      text: "Xin lỗi, câu hỏi của bạn có vẻ chưa khớp với 50 tình huống trong kho dữ liệu của tôi. \n\n💡 Mẹo nhỏ: Bạn hãy gõ các từ khóa ngắn như: 'nháy mắt', 'bùng phát', 'chỗ ngồi', 'thi cử', 'bạn bè', 'phụ huynh', 'điện thoại', 'cbit'...\n\nHoặc bấm vào nút **\"Danh mục Câu hỏi\"** ở góc trên để khám phá Thư viện Bách khoa về TIC nhé!",
      sources: []
    };
  }
}

function Sources({ list }) {
  if (!list?.length) return null;
  return (
    <div className="sources" style={{ marginTop: '12px' }}>
      <b style={{ color: '#0f9885' }}><BookOpen size={15} /> Nguồn y khoa trích dẫn (CDC/NHS):</b>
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
  
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  useEffect(() => { bottom.current?.scrollIntoView?.({ behavior: 'smooth' }); }, [messages, busy]);
  
  useEffect(() => {
    if (!seed) { seedUsed.current = null; return; }
    if (typeof seed === 'string' && seedUsed.current !== seed) {
      seedUsed.current = seed;
      setQuestion(seed.slice(0, MAX_Q));
      onSeedUsed?.();
    }
  }, [seed, onSeedUsed]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.dropdown-container')) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  async function ask(raw) {
    const currentQ = String(raw || '').trim().slice(0, MAX_Q);
    if (!currentQ || busyRef.current) return;
    
    setQuestion('');
    setShowTopics(false);
    setIsDropdownOpen(false);
    setBusy(true);
    busyRef.current = true;
    
    const newMsgs = [...messages, { role: 'user', content: currentQ }];
    setMessages(newMsgs);

    await new Promise(resolve => setTimeout(resolve, 800)); 
    
    const result = findAnswer(currentQ);
    
    setMessages([...newMsgs, { 
      role: 'assistant', 
      content: result.text, 
      sources: result.sources 
    }]);

    setBusy(false);
    busyRef.current = false;
  }

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    notify?.("Đã sao chép nội dung");
  };

  return (
    <div className="assistant-shell" style={{ position: 'relative' }}>
      
      <div className="chat-main" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        
        <div className="chat-top" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingRight: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div className="chat-avatar"><Bot size={20} /></div>
            <div><b>Trợ lý TICare</b><br/><small>Từ điển Ngoại tuyến Toàn diện (CDC/NHS)</small></div>
          </div>
          
          <div className="dropdown-container" style={{ position: 'relative' }}>
             <button 
                type="button"
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                style={{ background: '#0f9885', color: 'white', border: 'none', padding: '9px 16px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: '500', boxShadow: '0 2px 6px rgba(15,152,133,0.3)' }}>
                <BookOpen size={14} /> Danh mục Câu hỏi <ChevronDown size={16} />
             </button>
             
             {isDropdownOpen && (
               <div style={{ position: 'absolute', top: '110%', right: '0', background: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', width: '380px', maxHeight: '480px', overflowY: 'auto', boxShadow: '0 12px 30px rgba(0,0,0,0.15)', zIndex: 10 }}>
                 
                 {SUGGEST_CATEGORIES.map((group, gIdx) => (
                   <div key={gIdx}>
                     <div style={{ padding: '10px 15px', background: '#f1f8f7', borderBottom: '1px solid #e2e8f0', borderTop: gIdx === 0 ? 'none' : '1px solid #e2e8f0', fontWeight: '700', color: '#0b7062', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px', position: 'sticky', top: 0, zIndex: 2 }}>
                       {group.category}
                     </div>
                     {group.questions.map((sq, qIdx) => (
                       <div 
                         key={qIdx} 
                         onClick={() => ask(sq)}
                         style={{ padding: '12px 15px 12px 25px', borderBottom: '1px solid #f8fafc', cursor: 'pointer', fontSize: '13.5px', color: '#334155', transition: 'all 0.2s', position: 'relative' }}
                         onMouseOver={(e) => { e.currentTarget.style.background = '#f8fafc'; e.currentTarget.style.color = '#0f9885'; }}
                         onMouseOut={(e) => { e.currentTarget.style.background = 'white'; e.currentTarget.style.color = '#334155'; }}
                       >
                         • {sq}
                       </div>
                     ))}
                   </div>
                 ))}

               </div>
             )}
          </div>
        </div>

        <div className="chat-history" style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>
          {showTopics && messages.length === 0 && (
            <div className="chat-welcome" style={{ textAlign: 'center', marginTop: '40px' }}>
              <div className="big-bot" style={{ boxShadow: '0 0 24px rgba(15, 152, 133, 0.25)', display: 'inline-flex', padding: '20px', borderRadius: '50%', background: '#e0f6f4', color: '#0f9885' }}>
                <Bot size={40} />
              </div>
              <h2 style={{ color: '#1e293b', marginTop: '20px' }}>Chào bạn, tôi có thể giúp gì?</h2>
              <p style={{ color: '#64748b', maxWidth: '550px', margin: '10px auto', lineHeight: '1.6' }}>
                Tôi là Trợ lý AI TICare Ngoại tuyến. Tôi cung cấp 50 tài liệu y khoa và tình huống học đường chuyên sâu về hội chứng TIC dành cho giáo viên (Tham khảo từ CDC Hoa Kỳ và NHS Anh Quốc).<br/>
                <b>Bấm chọn danh mục phía trên</b> để xem toàn bộ dữ liệu.
              </p>

              <div className="suggestions" style={{ marginTop: '24px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '10px', maxWidth: '750px', margin: '24px auto 0' }}>
                {WELCOME_SUGGESTIONS.map((text, i) => (
                  <button key={i} onClick={() => ask(text)} style={{ textAlign: 'left', padding: '12px 16px' }}>
                    <span>{text}</span>
                    <ArrowRight size={14} style={{ color: '#0f9885', flexShrink: 0 }} />
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m, i) => (
            <div key={i} className={`chat-bubble-row ${m.role}`} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start', marginBottom: '20px' }}>
              {m.role === 'assistant' && <div className="tiny-bot" style={{ width: '30px', height: '30px', background: '#e0f6f4', borderRadius: '11px', display: 'grid', placeItems: 'center', color: '#0f9885', flexShrink: 0 }}><Bot size={16} /></div>}
              
              <div style={{ maxWidth: '85%' }}>
                <div className={`chat-bubble ${m.role}`} style={{ padding: '15px 20px', borderRadius: '15px', lineHeight: '1.6', fontSize: '14.5px', background: m.role === 'user' ? '#0f9885' : '#f8fafc', color: m.role === 'user' ? 'white' : '#1e293b', borderBottomRightRadius: m.role === 'user' ? 0 : '15px', borderBottomLeftRadius: m.role === 'assistant' ? 0 : '15px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', textAlign: 'justify' }}>
                  <div className="chat-text" style={{ whiteSpace: 'pre-wrap' }}>{m.content}</div>
                </div>
                
                {m.role === 'assistant' && (
                  <>
                    <Sources list={m.sources} />
                    <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
                       <button type="button" onClick={() => handleCopy(m.content)} className="action-btn" style={{ background: 'transparent', border: 'none', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px', cursor: 'pointer', padding: '4px 8px', borderRadius: '6px' }} onMouseOver={e=>e.currentTarget.style.background='#f1f5f9'} onMouseOut={e=>e.currentTarget.style.background='transparent'}><Copy size={12}/> Sao chép</button>
                       <button type="button" className="action-btn" style={{ background: 'transparent', border: 'none', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px', cursor: 'pointer', padding: '4px 8px', borderRadius: '6px' }} onMouseOver={e=>e.currentTarget.style.background='#f1f5f9'} onMouseOut={e=>e.currentTarget.style.background='transparent'}><ThumbsUp size={12}/> Hữu ích</button>
                    </div>
                  </>
                )}
              </div>

              {m.role === 'user' && <div className="tiny-user" style={{ width: '30px', height: '30px', background: '#dcece8', borderRadius: '11px', display: 'grid', placeItems: 'center', color: '#0f9885', flexShrink: 0 }}><User size={16} /></div>}
            </div>
          ))}

          {busy && (
            <div className="chat-bubble-row assistant" style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', marginBottom: '20px' }}>
              <div className="tiny-bot" style={{ width: '30px', height: '30px', background: '#e0f6f4', borderRadius: '11px', display: 'grid', placeItems: 'center', color: '#0f9885', flexShrink: 0 }}><Bot size={16} /></div>
              <div className="chat-bubble assistant" style={{ padding: '15px 20px', borderRadius: '15px', background: '#f8fafc', borderBottomLeftRadius: 0, boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                <div className="typing-indicator" style={{ display: 'flex', gap: '5px' }}>
                  <span className="typing-dot" style={{ width: '8px', height: '8px', background: '#0f9885', borderRadius: '50%', animation: 'typingBounce 1.4s infinite ease-in-out both', animationDelay: '-0.32s' }}></span>
                  <span className="typing-dot" style={{ width: '8px', height: '8px', background: '#0f9885', borderRadius: '50%', animation: 'typingBounce 1.4s infinite ease-in-out both', animationDelay: '-0.16s' }}></span>
                  <span className="typing-dot" style={{ width: '8px', height: '8px', background: '#0f9885', borderRadius: '50%', animation: 'typingBounce 1.4s infinite ease-in-out both' }}></span>
                </div>
              </div>
            </div>
          )}
          <div ref={bottom} />
        </div>

        <form className="chat-input" onSubmit={e => { e.preventDefault(); ask(question); }} style={{ padding: '15px', borderTop: '1px solid #e2e8f0', display: 'flex', gap: '10px', background: 'white' }}>
          <input 
             value={question} 
             onChange={e => setQuestion(e.target.value)} 
             placeholder="Gõ từ khóa (VD: kham o dau, di truyen, tru diem, game, nhay mat)..." 
             disabled={busy} 
             maxLength={MAX_Q} 
             style={{ flex: 1, padding: '12px 18px', border: '1px solid #cbd5e1', borderRadius: '24px', fontSize: '14px', outline: 'none' }}
          />
          <button type="submit" disabled={!question.trim() || busy} style={{ background: question.trim() ? '#0f9885' : '#cbd5e1', color: 'white', border: 'none', width: '44px', height: '44px', borderRadius: '50%', display: 'grid', placeItems: 'center', cursor: question.trim() ? 'pointer' : 'not-allowed', transition: '0.3s', flexShrink: 0 }}>
             <Send size={18} />
          </button>
        </form>
        <div className="chat-disclaimer" style={{ textAlign: 'center', fontSize: '11px', color: '#94a3b8', paddingBottom: '15px', background: 'white' }}>
          <Info size={11} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }} /> 
          Hệ thống đang hoạt động ở chế độ Ngoại tuyến, không thu thập dữ liệu cá nhân.
        </div>
      </div>
    </div>
  );
}
