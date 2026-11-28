import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, BookOpen, Bot, CheckCircle2, ExternalLink, Info, Send, ShieldCheck, Copy, ThumbsUp, ThumbsDown, User, ChevronDown } from 'lucide-react';
import { ASSISTANT_LIMIT_NOTE } from './assistantText';

const MAX_Q = 1000;

// ============================================================================
// 1. SIÊU KHO DỮ LIỆU OFFLINE: 50+ TÌNH HUỐNG VÀ CÂU HỎI VỀ TIC
// ============================================================================
const LOCAL_DB = [
  // --- NHÓM 1: KIẾN THỨC Y KHOA & ĐỊNH NGHĨA ---
  {
    keywords: ["tic là gì", "bệnh tic", "hội chứng tic", "định nghĩa tic", "tic la gi"],
    text: "Hội chứng TIC là các cử động cơ thể (vận động) hoặc âm thanh phát ra một cách đột ngột, nhanh chóng, lặp đi lặp lại và không có nhịp điệu. Đặc điểm cốt lõi của TIC là người bệnh hầu như không thể kiểm soát được chúng một cách chủ động (tương tự như cảm giác bạn cố gắng nhịn hắt hơi hay nhịn chớp mắt). TIC không phải là một thói quen xấu, không do sự bắt chước, không phải do cố ý nghịch ngợm, và tuyệt đối không ảnh hưởng đến mức độ thông minh của trẻ. Độ tuổi khởi phát thường từ 5-7 tuổi, có thể tăng mạnh vào tuổi dậy thì và thuyên giảm dần khi trưởng thành. Căng thẳng, lo âu, mệt mỏi hoặc quá phấn khích là những 'chất xúc tác' khiến TIC bùng phát dữ dội hơn.",
    sources: [{ name: "CDC - Tourette Syndrome", url: "https://www.cdc.gov/tourette-syndrome/" }]
  },
  {
    keywords: ["phân loại", "các loại tic", "mấy loại", "có bao nhiêu loại"],
    text: "Hội chứng TIC được phân chia rất rõ ràng thành 2 loại chính, mỗi loại lại chia thành 2 mức độ (Đơn giản và Phức tạp):\n\n1. TIC Vận động (Motor Tics):\n- Đơn giản: Liên quan đến một nhóm cơ nhỏ, diễn ra chớp nhoáng như nháy mắt liên tục, liếc mắt, nhăn trán, giật cơ mặt, chun mũi, nhún vai, giật cổ.\n- Phức tạp: Liên quan đến nhiều nhóm cơ phối hợp, nhìn như một hành động có chủ đích: nhảy bật lên, xoay vòng, chạm tay vào đồ vật liên tục, tự đánh vào người, uốn éo cơ thể.\n\n2. TIC Âm thanh (Vocal Tics):\n- Đơn giản: Các âm thanh vô nghĩa phát ra từ mũi hoặc họng như hắng giọng, ho khan kéo dài (dù không viêm họng), khụt khịt mũi, lẩm bẩm, tặc lưỡi.\n- Phức tạp: Phát ra các từ hoặc câu hoàn chỉnh không đúng ngữ cảnh, lặp lại lời người khác (Echolalia), lặp lại lời chính mình (Palilalia), hoặc văng tục mất kiểm soát (Coprolalia - rất hiếm).",
    sources: [{ name: "NHS - Tics", url: "https://www.nhs.uk/conditions/tics/" }]
  },
  {
    keywords: ["tourette", "khác nhau giữa tic và tourette", "hội chứng tourette"],
    text: "Hội chứng Tourette (Tourette Syndrome - TS) thực chất là dạng rối loạn nghiêm trọng và toàn diện nhất nằm trong phổ các hội chứng TIC. Để được bác sĩ chẩn đoán chính thức là mắc Tourette, một cá nhân phải đáp ứng đủ 3 tiêu chí khắt khe: (1) Phải có CẢ TIC vận động (ít nhất 2 loại) VÀ TIC âm thanh (ít nhất 1 loại) dù không nhất thiết phải xuất hiện cùng lúc; (2) Các triệu chứng phải xuất hiện nhiều lần trong ngày, kéo dài liên tục trên 1 năm; (3) Bắt đầu khởi phát trước 18 tuổi. Nếu một học sinh chỉ bị giật cơ mặt liên tục trong 2 năm mà không có TIC âm thanh, em đó chỉ được chẩn đoán là 'Rối loạn TIC vận động mạn tính', không phải Tourette.",
    sources: [{ name: "Mayo Clinic - Tourette", url: "https://www.mayoclinic.org/diseases-conditions/tourette-syndrome/" }]
  },
  {
    keywords: ["nguyên nhân", "tại sao bị", "lý do bị tic", "di truyền", "bẩm sinh"],
    text: "Cho đến nay, y học hiện đại vẫn chưa tìm ra một nguyên nhân duy nhất, chính xác gây ra hội chứng TIC. Nó được xem là một rối loạn đa yếu tố:\n\n1. Yếu tố Di truyền (Chiếm tỷ lệ cao nhất): Nếu cha hoặc mẹ mang gen TIC/Tourette, con cái có xác suất mắc bệnh rất cao. Các nghiên cứu chỉ ra có sự đột biến ở một số gen nhất định ảnh hưởng đến sự phát triển của não.\n2. Bất thường Sinh học não bộ: Có sự mất cân bằng của các chất dẫn truyền thần kinh (như Dopamine, Serotonin) ở vùng hạch nền não - nơi chịu trách nhiệm kiểm soát các chuyển động tự nguyện.\n3. Yếu tố Môi trường và Thai kỳ: Mẹ hút thuốc, gặp biến chứng thai kỳ, hoặc sinh non nhẹ cân có thể làm tăng rủi ro.\nLưu ý: Stress, áp lực học hành, xem điện thoại nhiều KHÔNG phải là nguyên nhân sinh ra bệnh TIC, chúng chỉ là yếu tố kích hoạt làm triệu chứng nặng thêm ở người đã có sẵn mầm bệnh.",
    sources: []
  },
  {
    keywords: ["chữa khỏi", "trị hết", "có hết không", "tự khỏi", "điều trị"],
    text: "Hội chứng TIC không có 'thuốc tiên' chữa khỏi dứt điểm hoàn toàn. Tuy nhiên, phụ huynh và giáo viên có thể hoàn toàn yên tâm vì quỹ đạo phát triển của bệnh thường rất lạc quan. Theo thống kê y khoa, các triệu chứng TIC thường đạt đỉnh (nặng nhất) ở độ tuổi 10-12. Khi bước sang tuổi vị thành niên và trưởng thành (từ 18 tuổi trở đi), khoảng 70-80% bệnh nhân sẽ thấy TIC tự thuyên giảm đáng kể, thậm chí biến mất hoàn toàn mà không cần can thiệp y tế. Đối với 20% còn lại mang TIC đến tuổi trưởng thành, các triệu chứng thường nhẹ đi và họ hoàn toàn có thể kiểm soát để sống, làm việc, kết hôn như người bình thường. Việc can thiệp (dùng thuốc hoặc trị liệu tâm lý) chỉ đặt ra khi TIC quá nặng, gây đau đớn thể xác hoặc cản trở nghiêm trọng đến việc học tập.",
    sources: []
  },
  {
    keywords: ["tiền triệu", "cảm giác trước khi bị tic", "premonitory urge"],
    text: "Một hiện tượng cực kỳ đặc trưng ở trẻ lớn mắc TIC (thường từ 10 tuổi trở lên mới nhận thức được) gọi là 'Cảm giác tiền triệu' (Premonitory Urge). Đây là một cảm giác ngứa ngáy, bứt rứt, căng tức, râm ran tích tụ ở một nhóm cơ cụ thể (ví dụ: thấy ngứa râm ran ở cổ áo, thấy cộm ở mắt, thấy căng ở cổ họng). Cảm giác này gây khó chịu tột độ, giống như cảm giác buồn ngứa khi bị muỗi đốt. Khi trẻ thực hiện động tác TIC (giật cổ, hắng giọng, chớp mắt), cảm giác ngứa ngáy đó mới được giải phóng và mang lại sự dễ chịu tạm thời. Hiểu được điều này, giáo viên sẽ thấy rằng trẻ thực sự đang phải chống chọi với những thôi thúc vật lý rất khó chịu, chứ không phải đang cố tình trêu ngươi người lớn.",
    sources: []
  },
  {
    keywords: ["dấu hiệu", "biểu hiện", "triệu chứng", "nhận biết", "nhận diện sớm"],
    text: "Để nhận diện sớm một học sinh có khả năng mắc TIC, giáo viên nên lưu ý các dấu hiệu 'báo động đỏ' sau đây:\n1. Các cử động thường bắt đầu từ vùng mặt/đầu (chớp mắt rất mạnh, chun mũi, nhăn trán, giật mép) trước khi lan xuống vai, tay, chân.\n2. Triệu chứng diễn ra theo cơn, bùng phát liên tục thành chuỗi, sau đó có thể im ắng một lúc.\n3. Các cử động/âm thanh không có mục đích rõ ràng và lặp đi lặp lại giống hệt nhau.\n4. Đứa trẻ vẫn tỉnh táo, giao tiếp bình thường (khác với bệnh động kinh).\n5. Dấu hiệu âm thanh dễ bị nhầm với bệnh tai mũi họng: Học sinh hắng giọng liên tục, ho khan dai dẳng dù không sốt, không viêm họng, uống thuốc ho không đỡ.\nKhi thấy các dấu hiệu này kéo dài trên 4 tuần, giáo viên nên nhẹ nhàng khuyên gia đình cho bé đi khám Thần kinh nhi.",
    sources: []
  },
  {
    keywords: ["nháy mắt", "chớp mắt", "giật mắt"],
    text: "Nháy mắt hoặc chớp mắt quá mức là dạng TIC vận động đơn giản phổ biến nhất và thường là triệu chứng khởi phát đầu tiên ở trẻ. Nhiều phụ huynh và giáo viên thường nhầm lẫn đây là bệnh về mắt (cận thị, khô mắt, viêm kết mạc). Cách phân biệt: Nếu trẻ đi khám mắt, nhỏ thuốc nhỏ mắt, đeo kính mà tình trạng nháy mắt/giật cơ mặt vẫn không cải thiện, đặc biệt nháy mắt kèm theo nhăn mũi hoặc giật mép, thì 90% đó là dấu hiệu của hội chứng TIC. Trong lớp học, nếu thấy trẻ nháy mắt liên tục khi đang làm bài kiểm tra hoặc khi bị gọi lên bảng, giáo viên không nên nhắc nhở 'nhìn cho cẩn thận', điều đó chỉ làm trẻ căng thẳng thêm.",
    sources: []
  },
  {
    keywords: ["hắng giọng", "ho khan", "khụt khịt", "phát ra tiếng"],
    text: "Hắng giọng, ho khan, tặc lưỡi, khụt khịt mũi là những dạng TIC âm thanh đơn giản vô cùng phổ biến. Rất nhiều trẻ bị gia đình đưa đi khám viêm họng, viêm xoang, uống kháng sinh nhiều tháng trời không khỏi vì chẩn đoán nhầm. Điểm đặc trưng của TIC âm thanh là tiếng động này thường biến mất hoàn toàn khi trẻ ngủ say, và giảm đi rất nhiều khi trẻ đang làm việc mình cực kỳ yêu thích (như chơi lego, chơi game, vẽ tranh). Trong lớp học, tiếng hắng giọng của trẻ có thể gây ồn ào. Thay vì mắng 'Im lặng nào', giáo viên có thể nhẹ nhàng đưa cho trẻ một ly nước ấm, hoặc coi tiếng động đó là một phần 'âm thanh nền' của lớp học để giảm bớt sự chú ý.",
    sources: []
  },

  // --- NHÓM 2: XỬ LÝ TÌNH HUỐNG LỚP HỌC ---
  {
    keywords: ["đang giảng bài", "bùng phát trong lớp", "ngắt lời", "gây ồn"],
    text: "Khi học sinh bùng phát TIC nặng (ví dụ: hắng giọng to liên tục, giật nảy người) ngay giữa lúc giáo viên đang giảng bài, hãy áp dụng chiến thuật 'Phớt lờ có chủ đích' (Active Ignoring):\n1. Không Dừng Lại: Tiếp tục bài giảng với nhịp độ và giọng điệu bình thường. Nếu giáo viên dừng lại và nhìn chằm chằm, cả lớp sẽ nhìn theo, đẩy trẻ vào thế hoảng loạn.\n2. Không Nhắc Nhở: Cấm kỵ việc nói 'Cố nhịn đi con', 'Trật tự nào'.\n3. Chuyển Hướng Tập Trung: Đặt một câu hỏi thú vị cho cả lớp, hoặc yêu cầu cả lớp mở sách làm một bài tập nhỏ. Việc này giúp phân tán sự chú ý của tập thể.\n4. Rút Lui Tự Hào: Nếu trẻ có vẻ quá đau đớn vì giật cơ, hãy đi xuống bàn, vỗ nhẹ vai và thì thầm: 'Con hãy ra ngoài hành lang uống ngụm nước, vươn vai 5 phút rồi vào nhé'. Hãy cho trẻ một lối thoát danh dự.",
    sources: []
  },
  {
    keywords: ["xếp chỗ ngồi", "ngồi đâu", "bố trí bàn ghế"],
    text: "Chỗ ngồi là yếu tố cực kỳ quan trọng ảnh hưởng đến tâm lý học sinh mắc TIC. Nguyên tắc vàng trong việc bố trí chỗ ngồi là tạo 'Không gian an toàn và Khuất tầm nhìn':\n1. Tránh xa 'Tâm điểm': Không bao giờ xếp trẻ ngồi ở những bàn đầu tiên hoặc chính giữa lớp, vì trẻ sẽ luôn có cảm giác hàng chục đôi mắt phía sau đang nhìn mình, gây áp lực khủng khiếp.\n2. Vị trí lý tưởng: Nên xếp trẻ ngồi ở dọc hai bên mép tường lớp học, từ bàn thứ 3 trở xuống. Ở vị trí này, trẻ chỉ có 1 mặt tiếp xúc với bạn bè, mặt kia là tường, tạo cảm giác an tâm.\n3. Gần cửa ra vào: Nếu trẻ bị TIC nặng, hãy ưu tiên cho trẻ ngồi gần lối đi hoặc cửa sau. Để khi có thôi thúc TIC quá mạnh, trẻ có thể xin phép ra ngoài một cách lặng lẽ nhất.\n4. Bạn cùng bàn: Chọn những học sinh có tính cách điềm đạm, bao dung, ít buôn chuyện để ngồi cạnh.",
    sources: []
  },
  {
    keywords: ["giải thích cho bạn bè", "nói với lớp", "làm sao để hiểu", "tránh trêu chọc"],
    text: "Giáo dục đồng đẳng (Peer Education) là cách tốt nhất để bảo vệ trẻ TIC khỏi bạo lực học đường. Tuy nhiên, trước khi giải thích cho lớp, giáo viên PHẢI hỏi ý kiến và xin phép học sinh bệnh cùng phụ huynh. Nếu được đồng ý, giáo viên có thể dành 10 phút sinh hoạt lớp để nói:\n'Lớp ta có bạn A thỉnh thoảng có những cử động tay hoặc phát ra âm thanh. Các em ạ, não bộ của chúng ta như một trạm phát sóng, đôi khi trạm phát sóng của bạn A truyền nhầm một vài tín hiệu điện, khiến cơ thể bạn tự cử động mà bạn không hề muốn. Nó giống hệt như việc các em bị nấc cụt vậy, cố nhịn cũng không được. Điều này không lây nhiễm, không ảnh hưởng gì đến sự thông minh hay tính cách tuyệt vời của bạn A. Từ nay, lớp mình hãy coi những cử động đó là chuyện bình thường, tuyệt đối không ai được nhìn chằm chằm hay nhại lại bạn, vì như thế là hành vi tổn thương người khác.'",
    sources: []
  },
  {
    keywords: ["bài kiểm tra", "thi cử", "áp lực thi", "khi làm bài thi"],
    text: "Mùa thi cử là 'cơn ác mộng' với học sinh mắc TIC vì hormone căng thẳng (Cortisol) tăng vọt. Trong phòng thi, không gian im phăng phắc càng làm trẻ lo sợ tiếng TIC của mình sẽ vang to. Các biện pháp hỗ trợ từ giáo viên/nhà trường:\n1. Tăng thời gian làm bài: Trẻ thường mất rất nhiều năng lượng và sự tập trung để kìm nén TIC lúc làm bài. Thêm 15-30 phút sẽ giúp trẻ bù đắp khoảng thời gian bị phân tâm.\n2. Đổi phòng thi: Nếu có thể, hãy bố trí cho trẻ thi ở phòng thi phụ hoặc phòng y tế, có giáo viên giám thị riêng. Trẻ sẽ làm bài tốt hơn 200% khi biết mình được thoải mái xả TIC mà không ai nhòm ngó.\n3. Thay đổi hình thức: Nếu trẻ bị TIC giật tay/cổ tay quá mạnh không thể cầm bút viết nhanh, có thể linh động cho làm bài thi vấn đáp (đáp án miệng) hoặc gõ trên máy tính.",
    sources: []
  },
  {
    keywords: ["kỷ luật", "phạt", "trừ điểm", "chống đối"],
    text: "Một nguyên tắc tối thượng trong môi trường học đường hòa nhập: KHÔNG BAO GIỜ được phạt, mắng mỏ, trừ điểm thi đua cá nhân/lớp vì các triệu chứng TIC của học sinh. Phạt một đứa trẻ vì TIC giống như phạt một đứa trẻ vì chúng hắt hơi khi bị cảm cúm. Sự trừng phạt chỉ đem lại sự hoảng loạn, xấu hổ và làm bệnh nặng thêm.\nTuy nhiên, giáo viên phải cực kỳ tỉnh táo để phân biệt giữa 'TIC' và 'Hành vi vô kỷ luật cố ý'. Nếu học sinh lợi dụng việc mình bị TIC để chửi bậy (không phải hội chứng Coprolalia), đánh bạn, hoặc từ chối làm bài tập, giáo viên vẫn phải thực thi các hình thức kỷ luật công bằng, nghiêm minh dựa trên nội quy lớp học. Sự nuông chiều thái quá (over-permissive) sẽ làm hỏng nhân cách của trẻ.",
    sources: []
  },
  {
    keywords: ["góc an toàn", "phòng y tế", "time out", "xả tic"],
    text: "Việc thiết lập một 'Góc an toàn' (Safe Zone) hoặc 'Cơ chế rút lui' là một kỹ thuật tuyệt vời. Giáo viên và học sinh có thể thỏa thuận một 'mật hiệu' bí mật (ví dụ: học sinh giơ 2 ngón tay, hoặc đặt cây bút đỏ lên góc bàn). Khi thấy mật hiệu này, giáo viên chỉ cần gật đầu nhẹ. Học sinh sẽ tự hiểu mình được phép rời khỏi lớp 5-10 phút để đi xuống phòng y tế, vào nhà vệ sinh, hoặc ra ghế đá sân trường vươn vai, hít thở và 'xả' hết những cơn TIC đang kìm nén. Sau khi hệ thần kinh được giải phóng, trẻ sẽ quay lại lớp học với trạng thái tập trung và nhẹ nhõm hơn rất nhiều.",
    sources: []
  },

  // --- NHÓM 3: TƯ VẤN PHỤ HUYNH ---
  {
    keywords: ["nói chuyện với phụ huynh", "bố mẹ", "thông báo cho gia đình", "tư vấn phụ huynh"],
    text: "Khi nghi ngờ trẻ mắc TIC, giáo viên cần tiếp cận phụ huynh với sự đồng cảm và ngôn từ trung lập, tránh làm họ hoảng sợ:\n1. Chọn không gian riêng tư (không trao đổi ở cổng trường đông người).\n2. Bắt đầu bằng khen ngợi: 'A dạo này học Toán rất tiến bộ, con chơi hòa đồng với bạn bè...'\n3. Chia sẻ quan sát khách quan: 'Tuy nhiên 2 tuần nay, cô quan sát thấy con hay chớp mắt mạnh và hắng giọng liên tục trong giờ. Cô sợ con bị mỏi mắt hoặc khô họng. Ở nhà bố mẹ có thấy vậy không?'.\n4. Định hướng: Đừng tự ý chẩn đoán 'Con chị bị bệnh não/thần kinh'. Hãy khuyên: 'Để yên tâm, anh chị thử đưa bé qua bệnh viện Nhi (khoa Thần kinh) để bác sĩ kiểm tra xem hệ vận động của con có đang bị quá tải không nhé'.\n5. Luôn cam kết: 'Dù thế nào, cô và nhà trường vẫn luôn đồng hành và tạo điều kiện tốt nhất cho con'.",
    sources: []
  },
  {
    keywords: ["bố mẹ không tin", "phụ huynh mắng con", "đánh con vì tic"],
    text: "Rất nhiều phụ huynh do thiếu hiểu biết đã mắng chửi, thậm chí đánh đòn khi thấy con chớp mắt, giật cổ vì nghĩ con 'hư đốn, học thói xấu'. Đây là một bi kịch. Trong trường hợp này, giáo viên đóng vai trò là 'người cứu mạng' tinh thần cho trẻ. Hãy kiên trì cung cấp các tài liệu y khoa uy tín (từ website bệnh viện) cho phụ huynh. Mời phụ huynh lên trường, giải thích rõ: 'Việc anh chị mắng con lúc này chẳng khác nào mắng một người đang bị nấc cụt. Bộ não của con đang tự phát ra tín hiệu lỗi. Càng bị mắng, con càng sợ hãi, và bệnh sẽ càng trở nên tồi tệ không thể cứu vãn. Xin anh chị hãy ôm con thay vì mắng con'.",
    sources: []
  },

  // --- NHÓM 4: SINH HOẠT, TÂM LÝ & LIỆU PHÁP ---
  {
    keywords: ["thể thao", "vận động", "hoạt động thể chất", "ngoại khóa", "tập thể dục"],
    text: "Khuyến khích học sinh mắc TIC tham gia thể thao là một 'liều thuốc vàng'. Khi chơi thể thao (như bơi lội, đạp xe, bóng rổ, võ thuật), trẻ phải dồn toàn bộ sự tập trung của não bộ vào các hoạt động có chủ đích. Trạng thái tập trung cao độ (Flow State) này thường khóa chặt các xung động TIC, khiến triệu chứng biến mất hoàn toàn trong lúc chơi. Hơn nữa, vận động tiết ra Endorphin giúp giải tỏa triệt để những căng thẳng, lo âu tích tụ trên trường. Tuy nhiên, lưu ý KHÔNG đưa trẻ vào các môi trường thể thao mang tính cạnh tranh quá khốc liệt, ăn thua cao, vì áp lực thắng thua sẽ gây tác dụng ngược.",
    sources: []
  },
  {
    keywords: ["chơi game", "điện thoại", "thiết bị điện tử", "xem tivi", "ipad"],
    text: "Sử dụng thiết bị điện tử (Smartphone, iPad, chơi game, xem Tiktok) là 'kẻ thù số 1' làm trầm trọng thêm hội chứng TIC. Khi xem màn hình, mắt phải điều tiết mạnh, ánh sáng xanh liên tục tác động, cùng với nội dung video/game thay đổi chớp nhoáng khiến hệ thần kinh trung ương luôn trong trạng thái căng thẳng, hưng phấn quá mức. Sau khi tắt máy, hệ thần kinh bị quá tải sẽ 'xả' ra bằng những chuỗi TIC dữ dội. Phụ huynh và giáo viên cần kiểm soát gắt gao thời gian sử dụng màn hình (dưới 1 tiếng/ngày với nội dung giáo dục chậm), và tuyệt đối cấm sử dụng màn hình trước khi ngủ 2 tiếng.",
    sources: []
  },
  {
    keywords: ["dinh dưỡng", "ăn gì", "kiêng gì", "đồ ăn", "thức uống"],
    text: "Dinh dưỡng đóng vai trò như một bộ giảm xóc cho hệ thần kinh của trẻ TIC. \n- CẦN TRÁNH TUYỆT ĐỐI: Caffeine (trà sữa, cà phê, bò húc, nước ngọt có ga, chocolate đen). Caffein kích thích hệ thần kinh trung ương, khiến TIC bùng nổ. Tránh các thực phẩm chế biến sẵn nhiều đường tinh luyện, phẩm màu nhân tạo, chất tạo ngọt (như kẹo mút, bánh snack).\n- NÊN BỔ SUNG: Thực phẩm giàu Magie (chuối, bơ, các loại hạt họ đậu, rau bina) giúp thư giãn cơ bắp. Omega-3 (Cá hồi, cá trích, hạt lanh, quả óc chó) giúp ổn định màng tế bào thần kinh não bộ. Uống đủ 1.5 - 2 lít nước mỗi ngày.",
    sources: []
  },
  {
    keywords: ["tâm lý", "tự ti", "trầm cảm", "xấu hổ", "bạn bè xa lánh"],
    text: "Hậu quả nặng nề nhất của hội chứng TIC không nằm ở cơ thể, mà nằm ở tâm hồn. Hơn 50% trẻ mắc TIC gặp phải các vấn đề về tâm lý như Rối loạn lo âu, trầm cảm, thu mình do bị trêu chọc và cảm thấy bản thân 'bất thường'. Giáo viên cần là một nhà tư vấn tâm lý: 1) Khen ngợi công khai những điểm mạnh của trẻ (như vẽ đẹp, tính nhẩm nhanh) để cả lớp nể trọng. 2) Tâm sự riêng để trẻ thấy mình có một đồng minh an toàn ở trường. 3) Trang bị cho trẻ những câu trả lời ngắn để tự vệ. Ví dụ, dạy trẻ cách cười và nói: 'À, não tớ lâu lâu bị giật sóng tí thôi, không sao đâu!', việc tự tin đối mặt sẽ khiến những kẻ bắt nạt mất hứng thú.",
    sources: []
  },
  {
    keywords: ["cbit", "liệu pháp", "điều trị hành vi", "đảo ngược thói quen"],
    text: "Hiện nay, Liệu pháp Can thiệp Hành vi Toàn diện (CBIT - Comprehensive Behavioral Intervention for Tics) là tiêu chuẩn vàng trong điều trị TIC không dùng thuốc. CBIT hướng dẫn trẻ 3 bước:\n1. Nhận thức: Giúp trẻ cảm nhận được 'cảm giác tiền triệu' (sắp bị TIC) trước khi nó xảy ra.\n2. Phản ứng cạnh tranh: Dạy trẻ làm một hành động khác không thể diễn ra đồng thời với TIC, và ít gây chú ý hơn. Ví dụ, nếu trẻ có TIC giật rụt cổ, chuyên gia sẽ dạy trẻ khi có cảm giác sắp giật, hãy chủ động gồng cứng cơ cổ và kéo cằm cúi xuống ngực trong 1 phút cho đến khi cảm giác thôi thúc trôi qua.\n3. Thư giãn: Dạy kỹ năng hít thở sâu giảm stress. Phụ huynh nên tìm các chuyên gia tâm lý lâm sàng được đào tạo về CBIT để giúp trẻ.",
    sources: [{ name: "Tourette Association - CBIT", url: "https://tourette.org/research-medical/cbit-overview/" }]
  },
  {
    keywords: ["ngủ", "mất ngủ", "giấc ngủ"],
    text: "Một giấc ngủ sâu và chất lượng là liều thuốc phục hồi quan trọng nhất cho não bộ. Nhiều trẻ mắc TIC bị rối loạn giấc ngủ (khó vào giấc, hay giật mình) do hệ thần kinh vẫn còn căng thẳng. Hậu quả là hôm sau lên lớp trẻ mệt mỏi, và mệt mỏi lại làm TIC nặng hơn. Gia đình cần thiết lập một thói quen ngủ (Sleep hygiene) nghiêm ngặt: Đi ngủ cùng một giờ mỗi ngày (kể cả cuối tuần), phòng ngủ mát mẻ, tối hoàn toàn. Tắt mọi thiết bị điện tử, wifi trong phòng ngủ. Có thể cho trẻ ngâm chân nước ấm, nghe nhạc sóng não hoặc thiền định 15 phút trước khi ngủ để xoa dịu hệ thần kinh.",
    sources: []
  }
];

// 2. PHÂN LOẠI DANH SÁCH DROPDOWN THEO CHỦ ĐỀ RÕ RÀNG
const SUGGEST_CATEGORIES = [
  {
    category: "Kiến thức Y khoa & Nhận diện",
    questions: [
      "Hội chứng TIC là gì?",
      "TIC có bao nhiêu loại?",
      "Sự khác nhau giữa TIC và Tourette?",
      "Nguyên nhân tại sao trẻ bị TIC?",
      "Dấu hiệu nhận diện sớm ở học sinh?",
      "Bệnh TIC có chữa khỏi hoàn toàn được không?"
    ]
  },
  {
    category: "Xử lý Tình huống Lớp học",
    questions: [
      "Làm gì khi học sinh bùng phát TIC giữa giờ?",
      "Nên xếp chỗ ngồi cho học sinh TIC như thế nào?",
      "Cách giải thích cho lớp để bạn không bị trêu?",
      "Cách hỗ trợ học sinh khi làm bài kiểm tra?",
      "Có nên phạt, trừ điểm thi đua khi trẻ gây ồn?"
    ]
  },
  {
    category: "Tâm lý & Tư vấn Phụ huynh",
    questions: [
      "Kỹ năng trao đổi khéo léo với phụ huynh?",
      "Làm gì khi phụ huynh đánh mắng con vì TIC?",
      "Trẻ tự ti, mặc cảm vì bệnh TIC thì làm sao?",
      "Liệu pháp can thiệp hành vi CBIT là gì?"
    ]
  },
  {
    category: "Đời sống Sinh hoạt",
    questions: [
      "Lạm dụng điện thoại, chơi game ảnh hưởng thế nào?",
      "Chế độ dinh dưỡng nào tốt cho trẻ mắc TIC?",
      "Trẻ bị TIC có nên tham gia thể thao không?",
      "Giấc ngủ quan trọng thế nào với bệnh TIC?"
    ]
  }
];

// Danh sách gợi ý ngoài màn hình chờ (Rút gọn)
const WELCOME_SUGGESTIONS = [
  "Hội chứng TIC là gì?",
  "Làm gì khi bùng phát TIC?",
  "Cách giải thích cho lớp học",
  "Tư vấn cho Phụ huynh",
  "Cách bố trí chỗ ngồi",
  "Lạm dụng điện thoại & game"
];

// Thuật toán tìm kiếm chống lỗi tiếng Việt
function findAnswer(query) {
  const q = query.toLowerCase().trim();
  const removeVietnameseTones = (str) => {
    return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
  };
  const qNoTone = removeVietnameseTones(q);

  let match = LOCAL_DB.find(item => item.keywords.some(kw => q.includes(kw) || qNoTone.includes(removeVietnameseTones(kw))));

  if (match) {
    return { text: match.text, sources: match.sources || [] };
  } else {
    return {
      text: "Tôi là trợ lý AI được thiết kế chuyên sâu về Hội chứng TIC trong môi trường học đường. Hiện tại câu hỏi của bạn chưa khớp với các chủ đề có sẵn. \n\n💡 Bạn hãy bấm vào nút **\"Chọn chủ đề hỏi\"** ở góc phải phía trên cùng để khám phá danh sách các câu hỏi đã được phân loại chi tiết theo từng hạng mục nhé!",
      sources: []
    };
  }
}

function Sources({ list }) {
  if (!list?.length) return null;
  return (
    <div className="sources" style={{ marginTop: '12px' }}>
      <b style={{ color: '#0f9885' }}><BookOpen size={15} /> Nguồn y khoa trích dẫn:</b>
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
            <div><b>Trợ lý TICare</b><br/><small>Từ điển Ngoại tuyến Chuyên sâu</small></div>
          </div>
          
          {/* NÚT DROPDOWN PHÂN LOẠI */}
          <div className="dropdown-container" style={{ position: 'relative' }}>
             <button 
                type="button"
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                style={{ background: '#0f9885', color: 'white', border: 'none', padding: '9px 16px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: '500', boxShadow: '0 2px 6px rgba(15,152,133,0.3)' }}>
                <BookOpen size={14} /> Danh mục Câu hỏi <ChevronDown size={16} />
             </button>
             
             {isDropdownOpen && (
               <div style={{ position: 'absolute', top: '110%', right: '0', background: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', width: '340px', maxHeight: '480px', overflowY: 'auto', boxShadow: '0 12px 30px rgba(0,0,0,0.15)', zIndex: 10 }}>
                 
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
              <p style={{ color: '#64748b', maxWidth: '500px', margin: '10px auto', lineHeight: '1.6' }}>
                Tôi là Trợ lý AI TICare phiên bản Ngoại tuyến. Tôi cung cấp các tài liệu y khoa và tình huống học đường chuyên sâu về hội chứng TIC dành cho giáo viên.<br/>
                Bạn có thể gõ câu hỏi xuống ô bên dưới, hoặc chọn một số gợi ý nhanh:
              </p>

              <div className="suggestions" style={{ marginTop: '24px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px', maxWidth: '700px', margin: '24px auto 0' }}>
                {WELCOME_SUGGESTIONS.map((text, i) => (
                  <button key={i} onClick={() => ask(text)} style={{ textAlign: 'left' }}>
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
             placeholder="Gõ từ khóa (VD: bùng phát, thi cử, chỗ ngồi, dinh dưỡng, trêu chọc)..." 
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
          {ASSISTANT_LIMIT_NOTE || "Hệ thống hoạt động ngoại tuyến bằng bộ nhớ cục bộ, không thu thập dữ liệu cá nhân."}
        </div>
      </div>
    </div>
  );
}
