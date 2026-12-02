import fs from 'fs';
import path from 'path';

const questions = JSON.parse(fs.readFileSync(path.resolve('src/data/questions.json'), 'utf8'));

const CHAPTER_ORDER = [
  'Khái niệm và quy tắc',
  'Văn hóa & đạo đức',
  'Kỹ thuật lái xe',
  'Cấu tạo & sửa chữa',
  'Biển báo',
  'Sa hình',
];

function makeTip(q) {
  const qt = q.question.toLowerCase();
  const corr = (q.options[q.answer[0] - 1] || '').toLowerCase();
  const ch = q.chapter;

  // --- CHƯƠNG I: KHÁI NIỆM VÀ QUY TẮC (1-180) ---
  if (ch === 'Khái niệm và quy tắc') {
    if (qt.includes('làn đường là gì')) {
      return { tip: 'Khái niệm "Làn đường" chọn ý có cụm "đủ chiều rộng cho xe chạy an toàn".', tipType: 'keyword' };
    }
    if (qt.includes('khổ giới hạn')) {
      return { tip: 'Khổ giới hạn = giới hạn cả "chiều rộng, chiều cao".', tipType: 'keyword' };
    }
    if (qt.includes('dừng xe') && qt.includes('hiểu như thế nào')) {
      return { tip: 'Dừng xe = đứng yên TẠM THỜI; Đỗ xe = đứng yên KHÔNG giới hạn thời gian.', tipType: 'memory-rhyme' };
    }
    if (qt.includes('đỗ xe') && qt.includes('hiểu như thế nào')) {
      return { tip: 'Đỗ xe = đứng yên KHÔNG giới hạn thời gian (Dừng tạm thời, Đỗ không hạn).', tipType: 'memory-rhyme' };
    }
    if (qt.includes('nồng độ cồn') && corr.includes('bị nghiêm cấm')) {
      return { tip: 'Đã lái xe là "Bị nghiêm cấm" nồng độ cồn (0%).', tipType: 'keyword' };
    }
    if (corr === '1. bị nghiêm cấm.' || corr === '2. bị nghiêm cấm.' || corr === '3. bị nghiêm cấm.') {
      return { tip: 'Hành vi vi phạm/nguy hiểm -> chọn ngay "Bị nghiêm cấm".', tipType: 'keyword' };
    }
    if (corr.includes('không được phép') && !qt.includes('hành vi nào')) {
      return { tip: 'Gặp câu hỏi có được kéo/đẩy/bám/lùi/vượt nguy hiểm -> chọn "Không được phép".', tipType: 'keyword' };
    }
    if (corr.includes('không được vượt')) {
      return { tip: 'Cầu hẹp, đường cong tầm nhìn hạn chế, xe ưu tiên phát tín hiệu -> "Không được vượt".', tipType: 'keyword' };
    }
    if (qt.includes('hiệu lệnh') && qt.includes('cảnh sát giao thông') && qt.includes('trái với')) {
      return { tip: 'Thứ tự hiệu lực: Người điều khiển GT > Đèn > Biển báo > Vạch kẻ đường.', tipType: 'memory-rhyme' };
    }
    if (qt.includes('biển báo hiệu đặt cố định') && qt.includes('tạm thời')) {
      return { tip: 'Cố định vs Tạm thời -> luôn theo "Biển báo hiệu tạm thời".', tipType: 'keyword' };
    }
    if (qt.includes('vòng xuyến') && qt.includes('nhường đường')) {
      return qt.includes('không có báo hiệu đi theo vòng xuyến')
        ? { tip: 'KHÔNG vòng xuyến: nhường bên PHẢI. CÓ vòng xuyến: nhường bên TRÁI.', tipType: 'memory-rhyme' }
        : { tip: 'CÓ vòng xuyến: nhường xe đi từ bên TRÁI. (Không vòng xuyến nhường phải).', tipType: 'memory-rhyme' };
    }
    if (qt.includes('còi') && qt.includes('thời gian nào')) {
      return { tip: 'Được dùng còi ban ngày: từ 05 giờ đến 22 giờ (22h–5h cấm còi khu dân cư).', tipType: 'memory-rhyme' };
    }
    if (qt.includes('từ 22 giờ') && qt.includes('đến 05 giờ') && qt.includes('báo hiệu')) {
      return { tip: 'Ban đêm (22h–5h) trong đô thị xin vượt: "Chỉ được báo hiệu bằng đèn".', tipType: 'keyword' };
    }
    if (qt.includes('khu đông dân cư') && qt.includes('đèn') && corr.includes('đèn chiếu gần')) {
      return { tip: 'Trong khu đông dân cư / hầm đường bộ / gặp xe ngược chiều -> luôn dùng "đèn chiếu gần (đèn cốt)".', tipType: 'keyword' };
    }
    if (qt.includes('bánh xe gần nhất') && qt.includes('bao nhiêu mét')) {
      return { tip: 'Khoảng cách bánh xe cách lề/vỉa hè không quá 0,25 mét.', tipType: 'memory-rhyme' };
    }
    if (qt.includes('xe ô tô đang đỗ ngược chiều') && qt.includes('bao nhiêu mét')) {
      return { tip: 'Dừng đỗ cách xe ngược chiều trên phố hẹp tối thiểu 20 mét.', tipType: 'memory-rhyme' };
    }
    if (qt.includes('tuổi') || qt.includes('hạng ')) {
      if (qt.includes('16 tuổi đến dưới 18')) return { tip: 'Từ 16 đến dưới 18 tuổi chỉ được lái "Xe gắn máy" (dưới 50cc).', tipType: 'memory-rhyme' };
      if (qt.includes('hạng b') && corr.includes('8 chỗ')) return { tip: 'Hạng B (mới 2025): chở người đến 8 chỗ (không kể lái xe), tải đến 3.500 kg.', tipType: 'pattern' };
      if (qt.includes('hạng c1')) return { tip: 'C1: tải trên 3.500 đến 7.500 kg; C: tải trên 7.500 kg.', tipType: 'memory-rhyme' };
      if (qt.includes('hạng c ') && !qt.includes('c1') && !qt.includes('ce')) return { tip: 'C1: 3,5–7,5 tấn; C: trên 7,5 tấn.', tipType: 'memory-rhyme' };
      if (qt.includes('hạng d1')) return { tip: 'D1: 8–16 chỗ; D2: 16–29 chỗ; D: trên 29 chỗ & giường nằm.', tipType: 'memory-rhyme' };
      if (qt.includes('hạng d2')) return { tip: 'D1: 8–16 chỗ; D2: 16–29 chỗ (tuổi 24); D: trên 29 chỗ (tuổi 27).', tipType: 'memory-rhyme' };
      if (qt.includes('hạng d ')) return { tip: 'Hạng D: trên 29 chỗ & giường nằm, đủ 27 tuổi.', tipType: 'memory-rhyme' };
      if (qt.includes('tuổi tối đa')) return { tip: 'Tuổi tối đa lái xe trên 29 chỗ: Nam 57, Nữ 55.', tipType: 'memory-rhyme' };
    }
    if (qt.includes('tốc độ khai thác tối đa')) {
      if (qt.includes('xe máy chuyên dùng, xe gắn máy')) return { tip: 'Xe gắn máy, xe máy chuyên dùng tối đa 40 km/h.', tipType: 'memory-rhyme' };
      if (qt.includes('trong khu vực đông dân cư')) {
        return qt.includes('hai làn')
          ? { tip: 'Trong KDC: Đường đôi/2 làn+ = 60 km/h; Đường 2 chiều/1 làn = 50 km/h.', tipType: 'memory-rhyme' }
          : { tip: 'Trong KDC: Đường 2 chiều/1 làn = 50 km/h; Đường đôi/2 làn+ = 60 km/h.', tipType: 'memory-rhyme' };
      }
      if (qt.includes('ngoài khu vực đông dân cư')) {
        return { tip: 'Ngoài KDC (2 làn+): Con 90 - Khách>28/Tải>3.5t 80 - Buýt/Mô tô 70 - Kéo rơ moóc/Xi téc 60 (1 làn giảm 10).', tipType: 'memory-rhyme' };
      }
    }
    if (qt.includes('khoảng cách an toàn') && qt.includes('tốc độ')) {
      return { tip: 'Mẹo khoảng cách: 60km/h->35m; 60-80->55m; 80-100->70m; 100-120->100m (lấy tốc độ lớn trừ 30).', tipType: 'memory-rhyme' };
    }
    if (qt.includes('thời gian lái xe liên tục')) return { tip: 'Lái xe liên tục không quá 4 giờ.', tipType: 'memory-rhyme' };
    if (qt.includes('thời gian làm việc') && qt.includes('một ngày')) return { tip: 'Làm việc trong 1 ngày không quá 10 giờ.', tipType: 'memory-rhyme' };
    if (corr.includes('cả ba ý trên') || corr.includes('cả hai ý trên')) {
      return { tip: 'Các ý đều đúng quy chuẩn an toàn -> chọn "Cả hai/ba ý trên".', tipType: 'pattern' };
    }
    return { tip: '', tipType: 'keyword' };
  }

  // --- CHƯƠNG II: VĂN HÓA & ĐẠO ĐỨC (181-205) ---
  if (ch === 'Văn hóa & đạo đức') {
    if (corr.includes('bị nghiêm cấm')) {
      return { tip: 'Bỏ trốn hoặc cố ý không cứu giúp người bị tai nạn -> "Bị nghiêm cấm".', tipType: 'keyword' };
    }
    if (qt.includes('phun thành tia')) {
      return { tip: 'Máu phun thành tia (động mạch) -> cầm máu KHÔNG trực tiếp (chặn động mạch).', tipType: 'keyword' };
    }
    if (qt.includes('không còn hô hấp')) {
      return { tip: 'Ngừng thở: đặt nằm ngửa, khai thông đường thở rồi mới hô hấp nhân tạo.', tipType: 'pattern' };
    }
    if (qt.includes('vũng nước')) {
      return { tip: 'Qua vũng nước có xe mô tô bên cạnh: giảm tốc độ cho xe chạy chậm.', tipType: 'keyword' };
    }
    if (corr.includes('cả ba ý trên') || corr.includes('cả hai ý trên') || corr.includes('ý 1 và ý 2')) {
      return { tip: 'Phần văn hóa & PCCC: các ý đều mang tính trách nhiệm, an toàn -> chọn ý tổng hợp.', tipType: 'pattern' };
    }
    return { tip: '', tipType: 'keyword' };
  }

  // --- CHƯƠNG III: KỸ THUẬT LÁI XE (206-263) ---
  if (ch === 'Kỹ thuật lái xe') {
    if (qt.includes('dốc') && corr.includes('số thấp')) {
      return { tip: 'Lên dốc cao hay xuống dốc dài đều "về số thấp" (tuyệt đối không về số N hay cắt côn).', tipType: 'memory-rhyme' };
    }
    if (qt.includes('ngập nước') && corr.includes('số thấp')) {
      return { tip: 'Qua đường ngập nước: ước lượng độ ngập, về số thấp, giữ đều ga.', tipType: 'keyword' };
    }
    if (qt.includes('ổ gà') && corr.includes('giảm tốc độ')) {
      return { tip: 'Đường nhiều ổ gà: giảm tốc độ, về số thấp, giữ đều ga.', tipType: 'keyword' };
    }
    if (qt.includes('hộp số tự động') && qt.includes('sử dụng chân')) {
      return { tip: 'Xe số tự động: KHÔNG dùng chân trái; chỉ dùng chân phải điều khiển ga và phanh.', tipType: 'memory-rhyme' };
    }
    if (qt.includes('vị trí') && qt.includes('điều chỉnh ghế')) {
      return { tip: 'Động cơ đang nổ, chỉnh ghế lái phải để cần số ở N, P hoặc số 0.', tipType: 'keyword' };
    }
    if (qt.includes('đèn pha') && qt.includes('ngược chiều')) {
      return { tip: 'Gặp đèn pha chói mắt: giảm tốc, giữ vững tay lái, nhìn chếch sang lề bên PHẢI.', tipType: 'keyword' };
    }
    if (qt.includes('mở cửa')) {
      return { tip: 'Mở cửa xe xuống: quan sát trước-sau-bên mở, mở HÉ cửa trước rồi mới mở đủ xuống.', tipType: 'keyword' };
    }
    if (qt.includes('bảng đồng hồ') || qt.includes('ký hiệu')) {
      if (corr.includes('phanh đỗ')) return { tip: 'Chữ BRAKE + dấu (!) đỏ = Đang sử dụng phanh đỗ.', tipType: 'pattern' };
      if (corr.includes('áp suất dầu')) return { tip: 'Hình bình dầu nhỏ giọt = Áp suất dầu ở mức thấp.', tipType: 'pattern' };
      if (corr.includes('cửa xe')) return { tip: 'Hình ô tô mở cửa = Cửa xe đóng chưa chặt.', tipType: 'pattern' };
      if (corr.includes('dây đai')) return { tip: 'Hình người thắt dây chéo = Chưa cài dây đai an toàn.', tipType: 'pattern' };
      if (corr.includes('nhiên liệu')) return { tip: 'Hình trụ bơm xăng = Sắp hết nhiên liệu.', tipType: 'pattern' };
    }
    if (corr.includes('cả ba ý trên') || corr.includes('cả hai ý trên') || corr.includes('ý 1 và ý')) {
      return { tip: 'Kỹ thuật an toàn gồm nhiều bước bổ trợ nhau -> chọn ý tổng hợp.', tipType: 'pattern' };
    }
    return { tip: '', tipType: 'keyword' };
  }

  // --- CHƯƠNG IV: CẤU TẠO & SỬA CHỮA (264-300) ---
  if (ch === 'Cấu tạo & sửa chữa') {
    if (qt.includes('niên hạn')) {
      return qt.includes('tải')
        ? { tip: 'Niên hạn: Xe tải = 25 năm; Xe chở người >8 chỗ = 20 năm.', tipType: 'memory-rhyme' }
        : { tip: 'Niên hạn: Xe chở người >8 chỗ = 20 năm; Xe tải = 25 năm.', tipType: 'memory-rhyme' };
    }
    if (qt.includes('động cơ diesel không nổ')) {
      return { tip: 'Động cơ Diesel KHÔNG dùng tia lửa điện (chỉ loại đáp án có "không có tia lửa điện").', tipType: 'keyword' };
    }
    if (qt.includes('động cơ 4 kỳ')) {
      return { tip: 'Động cơ 4 kỳ: pít tông thực hiện 4 hành trình, 1 lần sinh công.', tipType: 'keyword' };
    }
    if (qt.includes('ly hợp')) return { tip: 'Ly hợp (côn): truyền hoặc ngắt truyền động từ động cơ đến hộp số.', tipType: 'keyword' };
    if (qt.includes('hộp số')) return { tip: 'Hộp số: truyền/thay đổi mô men và giúp xe "chuyển động lùi".', tipType: 'keyword' };
    if (qt.includes('hệ thống lái')) return { tip: 'Hệ thống lái: dùng để "thay đổi hướng chuyển động".', tipType: 'keyword' };
    if (qt.includes('hệ thống phanh')) return { tip: 'Hệ thống phanh: dùng để "giảm tốc độ, dừng chuyển động".', tipType: 'keyword' };
    if (qt.includes('ký hiệu') || qt.includes('hình vẽ')) {
      if (corr.includes('nước làm mát')) return { tip: 'Hình nhiệt kế trên sóng nước = Nhiệt độ nước làm mát quá ngưỡng.', tipType: 'pattern' };
      if (corr.includes('kiểm tra động cơ')) return { tip: 'Hình khối động cơ màu vàng = Cần kiểm tra động cơ (Check Engine).', tipType: 'pattern' };
      if (corr.includes('áp suất lốp')) return { tip: 'Hình mặt cắt lốp có dấu (!) = Áp suất lốp không đủ.', tipType: 'pattern' };
      if (corr.includes('abs')) return { tip: 'Chữ ABS = Hệ thống chống bó cứng phanh bị lỗi.', tipType: 'pattern' };
      if (corr.includes('hệ thống lái')) return { tip: 'Hình vô lăng + dấu (!) = Hệ thống lái gặp sự cố.', tipType: 'pattern' };
      if (corr.includes('kích')) return { tip: 'Con đội chữ X = Dùng để kích (nâng) xe ô tô.', tipType: 'pattern' };
      if (corr.includes('phá cửa kính')) return { tip: 'Búa thoát hiểm màu đỏ = Phá cửa kính khẩn cấp.', tipType: 'pattern' };
      if (corr.includes('chữa cháy')) return { tip: 'Bình cứu hỏa = Chữa cháy khi hỏa hoạn.', tipType: 'pattern' };
      if (corr.includes('nguy hiểm')) return { tip: 'Tam giác đôi màu đỏ = Đèn cảnh báo nguy hiểm.', tipType: 'pattern' };
      if (corr.includes('eco')) return { tip: 'Chữ ECO màu xanh = Chế độ lái tiết kiệm nhiên liệu.', tipType: 'pattern' };
    }
    if (corr.includes('cả hai ý trên') || corr.includes('ý 1 và ý 2') || corr.includes('ý 2 và ý 3')) {
      return { tip: 'Yêu cầu kỹ thuật đầy đủ -> chọn ý tổng hợp.', tipType: 'pattern' };
    }
    return { tip: '', tipType: 'keyword' };
  }

  // --- CHƯƠNG V: BIỂN BÁO (301-485) ---
  if (ch === 'Biển báo') {
    if (qt.includes('cấm xe cơ giới') && qt.includes('trừ xe máy')) {
      return { tip: 'Biển P.103a (cấm ô tô) cấm luôn cả máy kéo & xe tải, trừ xe máy 2 bánh.', tipType: 'pattern' };
    }
    if (qt.includes('quay đầu') && qt.includes('rẽ trái')) {
      return { tip: 'Quy tắc 2025: Biển cấm rẽ trái KHÔNG cấm quay đầu; Biển cấm quay đầu KHÔNG cấm rẽ trái.', tipType: 'memory-rhyme' };
    }
    if (qt.includes('cấm đi ngược chiều')) {
      return { tip: 'Nền đỏ gạch ngang trắng = Cấm đi ngược chiều; Tròn trắng viền đỏ = Đường cấm.', tipType: 'pattern' };
    }
    if (qt.includes('ngày chẵn')) {
      return { tip: 'Cấm đỗ ngày lẻ = 1 gạch trắng (I); Cấm đỗ ngày chẵn = 2 gạch trắng (II). Cấm đỗ cả ngày cũng cấm luôn chẵn/lẻ.', tipType: 'memory-rhyme' };
    }
    if (qt.includes('ngày lẻ')) {
      return { tip: '1 gạch trắng = cấm ngày lẻ; 2 gạch trắng = cấm ngày chẵn.', tipType: 'memory-rhyme' };
    }
    if (qt.includes('stop') || (qt.includes('xe ưu tiên') && qt.includes('vẫn phải dừng'))) {
      return { tip: 'Biển STOP: mọi xe kể cả xe ưu tiên đều PHẢI dừng lại.', tipType: 'keyword' };
    }
    if (qt.includes('biển phụ') && qt.includes('mũi tên') && qt.includes('m')) {
      return { tip: 'Biển phụ có 2 mũi tên hai bên = "Chiều dài đoạn đường"; không mũi tên = "Khoảng cách đến nơi".', tipType: 'memory-rhyme' };
    }
    if (qt.includes('kết thúc đường cao tốc')) {
      return { tip: 'Biển chữ nhật nền xanh lá gạch chéo đỏ = Kết thúc đường cao tốc.', tipType: 'pattern' };
    }
    if (qt.includes('tốc độ tối đa') && qt.includes('ban đêm')) {
      return { tip: 'Biển nền đen chữ "ĐÊM 70" kèm giờ 22:00-5:00 = Tốc độ tối đa ban đêm.', tipType: 'pattern' };
    }
    if (qt.includes('giao nhau với đường không ưu tiên') || qt.includes('giao nhau với đường ưu tiên')) {
      return { tip: 'Tam giác đỉnh XUỐNG = Giao với đường ưu tiên (mình nhường). Tam giác đỉnh LÊN có mũi tên đậm = Giao với đường không ưu tiên (mình được ưu tiên).', tipType: 'memory-rhyme' };
    }
    if (qt.includes('hết tốc độ tối đa') || qt.includes('hết mọi lệnh cấm') || qt.includes('hết tốc độ tối thiểu')) {
      return { tip: 'Nền trắng viền xanh gạch đen: gạch số = hết tối đa; gạch trơn = hết mọi lệnh cấm. Nền xanh gạch đỏ = hết tối thiểu.', tipType: 'pattern' };
    }
    if (qt.includes('đường đôi') || qt.includes('kết thúc đường đôi')) {
      return { tip: 'Đảo phân cách ở TRÊN = Bắt đầu đường đôi; Đảo ở DƯỚI = Kết thúc đường đôi.', tipType: 'memory-rhyme' };
    }
    if (qt.includes('vạch') && (qt.includes('tim đường') || qt.includes('cùng chiều') || qt.includes('đè vạch'))) {
      return { tip: 'Vạch VÀNG phân chia 2 chiều (tim đường); Vạch TRẮNG phân chia làn cùng chiều; Nét ĐỨT được đè, nét LIỀN cấm đè.', tipType: 'memory-rhyme' };
    }
    return { tip: '', tipType: 'pattern' };
  }

  // --- CHƯƠNG VI: SA HÌNH (486-600) ---
  if (ch === 'Sa hình') {
    if (qt.includes('thứ tự') && corr.includes('công an')) {
      return { tip: '5 bước giải sa hình: Nhất chớm (vào giao lộ) -> Nhì ưu (Hỏa-Sự-Công-Thương) -> Tam đường (biển ưu tiên) -> Tứ hướng (phải trống-rẽ phải-đi thẳng-rẽ trái).', tipType: 'memory-rhyme' };
    }
    if (qt.includes('thứ tự') && corr.includes('chữa cháy')) {
      return { tip: 'Thứ tự xe ưu tiên: Xe chữa cháy (Hỏa) > Quân sự > Công an > Cứu thương.', tipType: 'memory-rhyme' };
    }
    if (qt.includes('thứ tự') && corr.includes('quân sự')) {
      return { tip: 'Thứ tự xe ưu tiên: Hỏa > Quân sự > Công an > Cứu thương.', tipType: 'memory-rhyme' };
    }
    if (qt.includes('vòng xuyến') || qt.includes('nhường đường') && qt.includes('đảo')) {
      return { tip: 'Tại vòng xuyến: có biển báo đi theo vòng xuyến thì nhường xe đi từ bên TRÁI.', tipType: 'memory-rhyme' };
    }
    if (qt.includes('cảnh sát giao thông') || (qt.includes('tất cả các xe phải dừng lại') && corr.includes('dừng lại'))) {
      return { tip: 'CSGT giơ tay THẲNG ĐỨNG: tất cả các hướng dừng lại; dang NGANG: hai bên được đi, trước-sau dừng.', tipType: 'memory-rhyme' };
    }
    if (qt.includes('xe kéo nhau')) {
      return { tip: 'Ô tô không được kéo theo 2 xe hoặc kéo rơ moóc/xe thô sơ sai quy định.', tipType: 'keyword' };
    }
    if (qt.includes('dừng đúng') && qt.includes('đường sắt')) {
      return { tip: 'Dừng cách ray đường sắt gần nhất tối thiểu 5 mét.', tipType: 'memory-rhyme' };
    }
    if (qt.includes('lùi') || qt.includes('vượt') || qt.includes('chuyển làn')) {
      return { tip: 'Không vượt nơi giao nhau/vạch liền vàng; gặp xe đang lùi hoặc xe container rẽ phải thì giảm tốc nhường đường.', tipType: 'pattern' };
    }
    return { tip: '', tipType: 'pattern' };
  }

  return { tip: '', tipType: 'keyword' };
}

// Process chapter by chapter
const allTips = [];
const chapterTipCounts = {};

for (const ch of CHAPTER_ORDER) {
  const chQs = questions.filter((q) => q.chapter === ch);
  let withTip = 0;
  for (const q of chQs) {
    const res = makeTip(q);
    allTips.push({
      id: q.id,
      tip: res.tip,
      tipType: res.tipType,
    });
    if (res.tip) withTip++;
  }
  chapterTipCounts[ch] = { total: chQs.length, withTip };
  console.log(`Chapter "${ch}": ${withTip}/${chQs.length} questions have tips`);
}

allTips.sort((a, b) => a.id - b.id);
fs.writeFileSync(path.resolve('src/data/tips.json'), JSON.stringify(allTips, null, 2), 'utf8');
console.log('Total tips entries:', allTips.length, 'Non-empty tips:', allTips.filter((t) => t.tip).length);
