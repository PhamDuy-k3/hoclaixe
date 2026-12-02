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
      return {
        tip: 'Nhớ cụm từ: Làn đường là phần đường chia theo chiều dọc và "có đủ chiều rộng cho xe chạy an toàn".',
        tipType: 'keyword',
      };
    }
    if (qt.includes('khổ giới hạn')) {
      return {
        tip: '"Khổ giới hạn" là giới hạn cả CHIỀU RỘNG và CHIỀU CAO của đường bộ (đáp án chỉ có 1 chiều là sai).',
        tipType: 'keyword',
      };
    }
    if (qt.includes('dừng xe') && qt.includes('hiểu như thế nào')) {
      return {
        tip: 'Phân biệt dễ nhớ: "Dừng xe" là đứng yên TẠM THỜI (không tắt máy, không rời vị trí lái); "Đỗ xe" là đứng yên KHÔNG giới hạn thời gian.',
        tipType: 'memory-rhyme',
      };
    }
    if (qt.includes('đỗ xe') && qt.includes('hiểu như thế nào')) {
      return {
        tip: 'Phân biệt dễ nhớ: "Đỗ xe" là đứng yên KHÔNG giới hạn thời gian; "Dừng xe" là đứng yên tạm thời.',
        tipType: 'memory-rhyme',
      };
    }
    if (qt.includes('nồng độ cồn') && corr.includes('bị nghiêm cấm')) {
      return {
        tip: 'Luật quy định cấm tuyệt đối nồng độ cồn (0%) khi lái xe -> chọn ngay "Bị nghiêm cấm".',
        tipType: 'keyword',
      };
    }
    if (corr === '1. bị nghiêm cấm.' || corr === '2. bị nghiêm cấm.' || corr === '3. bị nghiêm cấm.') {
      return {
        tip: 'Các hành vi nguy hiểm (cồn, ma túy, bỏ trốn, làm giả biển số...) -> luôn chọn "Bị nghiêm cấm".',
        tipType: 'keyword',
      };
    }
    if (corr.includes('không được phép') && !qt.includes('hành vi nào')) {
      return {
        tip: 'Câu hỏi có được bám, kéo, đẩy, lùi, vượt ở chỗ nguy hiểm hay không -> luôn chọn "Không được phép".',
        tipType: 'keyword',
      };
    }
    if (corr.includes('không được vượt')) {
      return {
        tip: 'Cầu hẹp 1 làn, đường cong tầm nhìn bị che, hoặc xe ưu tiên đang bật còi/đèn -> chọn "Không được vượt".',
        tipType: 'keyword',
      };
    }
    if (qt.includes('hiệu lệnh') && qt.includes('cảnh sát giao thông') && qt.includes('trái với')) {
      return {
        tip: 'Thứ tự nghe theo từ cao xuống thấp: Cảnh sát giao thông → Đèn tín hiệu → Biển báo → Vạch kẻ đường.',
        tipType: 'memory-rhyme',
      };
    }
    if (qt.includes('biển báo hiệu đặt cố định') && qt.includes('tạm thời')) {
      return {
        tip: 'Gặp cả biển cố định và biển tạm thời có ý nghĩa khác nhau -> luôn làm theo "Biển báo hiệu tạm thời".',
        tipType: 'keyword',
      };
    }
    if (qt.includes('vòng xuyến') && qt.includes('nhường đường')) {
      return qt.includes('không có báo hiệu đi theo vòng xuyến')
        ? {
            tip: 'Ngã tư KHÔNG có biển vòng xuyến: nhường cho xe đi đến từ BÊN PHẢI của mình.',
            tipType: 'memory-rhyme',
          }
        : {
            tip: 'Ngã tư CÓ biển vòng xuyến: nhường cho xe đang đi từ BÊN TRÁI (xe đã ở trong vòng xuyến).',
            tipType: 'memory-rhyme',
          };
    }
    if (qt.includes('còi') && qt.includes('thời gian nào')) {
      return {
        tip: 'Trong khu đông dân cư / bệnh viện, chỉ được bấm còi ban ngày từ 05 giờ đến 22 giờ (từ 22h đêm đến 5h sáng phải dùng đèn).',
        tipType: 'memory-rhyme',
      };
    }
    if (qt.includes('từ 22 giờ') && qt.includes('đến 05 giờ') && qt.includes('báo hiệu')) {
      return {
        tip: 'Ban đêm (22h–5h sáng) trong đô thị khi xin vượt -> "Chỉ được báo hiệu bằng đèn" (không bấm còi).',
        tipType: 'keyword',
      };
    }
    if (qt.includes('khu đông dân cư') && qt.includes('đèn') && corr.includes('đèn chiếu gần')) {
      return {
        tip: 'Đi trong khu dân cư có đèn đường, trong hầm đường bộ hoặc gặp xe ngược chiều -> luôn bật "Đèn chiếu gần (đèn cốt)" để không làm chói mắt.',
        tipType: 'keyword',
      };
    }
    if (qt.includes('bánh xe gần nhất') && qt.includes('bao nhiêu mét')) {
      return {
        tip: 'Khi dừng, đỗ xe sát lề đường/vỉa hè bên phải: bánh xe gần nhất không được cách xa quá 0,25 mét (25 cm).',
        tipType: 'memory-rhyme',
      };
    }
    if (qt.includes('xe ô tô đang đỗ ngược chiều') && qt.includes('bao nhiêu mét')) {
      return {
        tip: 'Trên đường phố hẹp, phải dừng đỗ cách xe ô tô đang đỗ ngược chiều tối thiểu 20 mét để tránh kẹt xe.',
        tipType: 'memory-rhyme',
      };
    }
    if (qt.includes('tuổi') || qt.includes('hạng ')) {
      if (qt.includes('16 tuổi đến dưới 18')) {
        return {
          tip: 'Người đủ 16 đến dưới 18 tuổi chỉ được điều khiển "Xe gắn máy" (dung tích dưới 50 cm3).',
          tipType: 'memory-rhyme',
        };
      }
      if (qt.includes('hạng b') && corr.includes('8 chỗ')) {
        return {
          tip: 'Quy định mới 2025: Bằng hạng B lái xe chở người đến 8 chỗ (không kể ghế lái) và xe tải đến 3.500 kg.',
          tipType: 'pattern',
        };
      }
      if (qt.includes('hạng c1')) {
        return {
          tip: 'Phân biệt bằng tải: Hạng B đến 3,5 tấn; Hạng C1 từ trên 3,5 đến 7,5 tấn; Hạng C trên 7,5 tấn.',
          tipType: 'memory-rhyme',
        };
      }
      if (qt.includes('hạng c ') && !qt.includes('c1') && !qt.includes('ce')) {
        return {
          tip: 'Hạng C1 lái xe tải 3,5–7,5 tấn; Hạng C lái xe tải nặng trên 7,5 tấn.',
          tipType: 'memory-rhyme',
        };
      }
      if (qt.includes('hạng d1')) {
        return {
          tip: 'Bằng chở khách: D1 là trên 8 đến 16 chỗ; D2 là trên 16 đến 29 chỗ; D là trên 29 chỗ và xe giường nằm.',
          tipType: 'memory-rhyme',
        };
      }
      if (qt.includes('hạng d2')) {
        return {
          tip: 'D2 lái xe trên 16 đến 29 chỗ (đủ 24 tuổi). Nhớ: D1 (8–16 chỗ), D2 (16–29 chỗ), D (trên 29 chỗ).',
          tipType: 'memory-rhyme',
        };
      }
      if (qt.includes('hạng d ')) {
        return {
          tip: 'Hạng D lái xe chở người trên 29 chỗ và xe giường nằm (người lái phải đủ 27 tuổi trở lên).',
          tipType: 'memory-rhyme',
        };
      }
      if (qt.includes('tuổi tối đa')) {
        return {
          tip: 'Tuổi tối đa lái xe khách trên 29 chỗ / giường nằm: Nam đủ 57 tuổi, Nữ đủ 55 tuổi.',
          tipType: 'memory-rhyme',
        };
      }
    }
    if (qt.includes('tốc độ khai thác tối đa')) {
      if (qt.includes('xe máy chuyên dùng, xe gắn máy')) {
        return {
          tip: 'Xe gắn máy (dưới 50cc) và xe máy chuyên dùng tốc độ tối đa luôn là 40 km/h.',
          tipType: 'memory-rhyme',
        };
      }
      if (qt.includes('trong khu vực đông dân cư')) {
        return {
          tip: 'Trong khu đông dân cư: Đường đôi hoặc đường 1 chiều có từ 2 làn xe trở lên = tối đa 60 km/h; Đường 2 chiều hoặc 1 làn xe = tối đa 50 km/h.',
          tipType: 'memory-rhyme',
        };
      }
      if (qt.includes('ngoài khu vực đông dân cư')) {
        return {
          tip: 'Ngoài khu dân cư (đường đôi / 2 làn trở lên): Xe con, tải ≤3,5 tấn: 90 km/h; Xe khách >28 chỗ, tải >3,5 tấn: 80 km/h; Xe buýt, mô tô: 70 km/h; Xe kéo rơ moóc, trộn bê tông: 60 km/h. (Nếu đường 1 làn thì giảm 10 km/h mỗi mức).',
          tipType: 'memory-rhyme',
        };
      }
    }
    if (qt.includes('khoảng cách an toàn') && qt.includes('tốc độ')) {
      return {
        tip: 'Mẹo nhớ khoảng cách an toàn: Lấy tốc độ lớn nhất trừ 30 (60 km/h → 35m; 60–80 km/h → 55m; 80–100 km/h → 70m; 100–120 km/h → 100m).',
        tipType: 'memory-rhyme',
      };
    }
    if (qt.includes('thời gian lái xe liên tục')) {
      return { tip: 'Người lái xe ô tô kinh doanh vận tải không được lái liên tục quá 4 giờ.', tipType: 'memory-rhyme' };
    }
    if (qt.includes('thời gian làm việc') && qt.includes('một ngày')) {
      return { tip: 'Tổng thời gian làm việc của tài xế kinh doanh vận tải trong 1 ngày không quá 10 giờ.', tipType: 'memory-rhyme' };
    }
    if (corr.includes('cả ba ý trên') || corr.includes('cả hai ý trên')) {
      return {
        tip: 'Khi đọc thấy các phương án phía trên đều mô tả đúng quy tắc an toàn, không có ý nào sai -> chọn "Cả hai/ba ý trên".',
        tipType: 'pattern',
      };
    }
    return { tip: '', tipType: 'keyword' };
  }

  // --- CHƯƠNG II: VĂN HÓA & ĐẠO ĐỨC (181-205) ---
  if (ch === 'Văn hóa & đạo đức') {
    if (corr.includes('bị nghiêm cấm')) {
      return {
        tip: 'Bỏ trốn sau khi gây tai nạn hoặc cố ý không cứu giúp người bị nạn -> luôn chọn "Bị nghiêm cấm".',
        tipType: 'keyword',
      };
    }
    if (qt.includes('phun thành tia')) {
      return {
        tip: 'Máu phun thành tia là đứt động mạch -> phải cầm máu KHÔNG trực tiếp (chặn động mạch phía trên vết thương).',
        tipType: 'keyword',
      };
    }
    if (qt.includes('không còn hô hấp')) {
      return {
        tip: 'Người ngừng thở: bước 1 đặt nằm ngửa & khai thông đường thở, sau đó mới hô hấp nhân tạo.',
        tipType: 'pattern',
      };
    }
    if (qt.includes('vũng nước')) {
      return {
        tip: 'Đi qua vũng nước cạnh người đi xe máy: giảm tốc độ chạy chậm để không bắn nước bẩn vào người khác.',
        tipType: 'keyword',
      };
    }
    if (corr.includes('cả ba ý trên') || corr.includes('cả hai ý trên') || corr.includes('ý 1 và ý 2')) {
      return {
        tip: 'Các câu về văn hóa giao thông và phòng cháy chữa cháy: nếu các ý đều đúng chuẩn mực đạo đức & an toàn -> chọn ý tổng hợp.',
        tipType: 'pattern',
      };
    }
    return { tip: '', tipType: 'keyword' };
  }

  // --- CHƯƠNG III: KỸ THUẬT LÁI XE (206-263) ---
  if (ch === 'Kỹ thuật lái xe') {
    if (qt.includes('dốc') && corr.includes('số thấp')) {
      return {
        tip: 'Cả khi LÊN dốc cao và XUỐNG dốc dài đều phải "về số thấp" để tận dụng lực kéo và phanh động cơ (tuyệt đối không về số 0/mo).',
        tipType: 'memory-rhyme',
      };
    }
    if (qt.includes('ngập nước') && corr.includes('số thấp')) {
      return {
        tip: 'Lái xe qua đường ngập nước: quan sát ước lượng độ ngập an toàn, về số thấp và giữ đều ga (không rồ ga hay để chết máy).',
        tipType: 'keyword',
      };
    }
    if (qt.includes('ổ gà') && corr.includes('giảm tốc độ')) {
      return { tip: 'Đường nhiều ổ gà: giảm tốc độ, về số thấp và giữ đều ga đi qua.', tipType: 'keyword' };
    }
    if (qt.includes('hộp số tự động') && qt.includes('sử dụng chân')) {
      return {
        tip: 'Lái xe số tự động: KHÔNG dùng chân trái; chỉ dùng chân phải để điều khiển cả bàn đạp ga và bàn đạp phanh.',
        tipType: 'memory-rhyme',
      };
    }
    if (qt.includes('vị trí') && qt.includes('điều chỉnh ghế')) {
      return {
        tip: 'Khi xe đã nổ máy, muốn chỉnh ghế lái phải đưa cần số về N (mo), P (đỗ) hoặc số 0 để xe không tự trôi.',
        tipType: 'keyword',
      };
    }
    if (qt.includes('đèn pha') && qt.includes('ngược chiều')) {
      return {
        tip: 'Bị đèn pha xe ngược chiều làm chói mắt: giảm tốc độ, giữ vững tay lái và nhìn chếch sang lề đường BÊN PHẢI.',
        tipType: 'keyword',
      };
    }
    if (qt.includes('mở cửa')) {
      return {
        tip: 'Mở cửa ô tô đúng cách: quan sát phía trước, phía sau và bên mở cửa → mở HÉ cánh cửa trước → an toàn mới mở đủ để xuống.',
        tipType: 'keyword',
      };
    }
    if (qt.includes('bảng đồng hồ') || qt.includes('ký hiệu')) {
      if (corr.includes('phanh đỗ')) return { tip: 'Đèn chữ BRAKE và dấu chấm than (!) màu đỏ = Phanh tay (phanh đỗ) đang kéo.', tipType: 'pattern' };
      if (corr.includes('áp suất dầu')) return { tip: 'Đèn hình bình dầu đang nhỏ giọt = Áp suất dầu bôi trơn động cơ ở mức thấp.', tipType: 'pattern' };
      if (corr.includes('cửa xe')) return { tip: 'Đèn hình chiếc xe có 2 cánh cửa mở = Cửa xe đóng chưa chặt.', tipType: 'pattern' };
      if (corr.includes('dây đai')) return { tip: 'Đèn hình người có dây chéo ngang ngực = Người ngồi ghế trước chưa thắt dây an toàn.', tipType: 'pattern' };
      if (corr.includes('nhiên liệu')) return { tip: 'Đèn hình cây xăng = Xe sắp hết nhiên liệu.', tipType: 'pattern' };
    }
    if (corr.includes('cả ba ý trên') || corr.includes('cả hai ý trên') || corr.includes('ý 1 và ý')) {
      return {
        tip: 'Kỹ thuật lái xe an toàn thường gồm nhiều thao tác phối hợp -> các ý đều đúng nên chọn ý tổng hợp.',
        tipType: 'pattern',
      };
    }
    return { tip: '', tipType: 'keyword' };
  }

  // --- CHƯƠNG IV: CẤU TẠO & SỬA CHỮA (264-300) ---
  if (ch === 'Cấu tạo & sửa chữa') {
    if (qt.includes('niên hạn')) {
      return {
        tip: 'Niên hạn sử dụng ô tô tính từ năm sản xuất: Xe tải = 25 năm; Xe chở người trên 8 chỗ = 20 năm.',
        tipType: 'memory-rhyme',
      };
    }
    if (qt.includes('động cơ diesel không nổ')) {
      return {
        tip: 'Động cơ Diesel (máy dầu) tự cháy bằng nén áp suất cao, KHÔNG dùng bugi đánh lửa -> loại bỏ các đáp án có chữ "không có tia lửa điện".',
        tipType: 'keyword',
      };
    }
    if (qt.includes('động cơ 4 kỳ')) {
      return { tip: 'Động cơ 4 kỳ: pít tông đi 4 hành trình (Nạp - Nén - Nổ - Xả) và chỉ có 1 lần sinh công.', tipType: 'keyword' };
    }
    if (qt.includes('ly hợp')) return { tip: 'Ly hợp (chân côn): dùng để truyền hoặc ngắt truyền động từ động cơ đến hộp số.', tipType: 'keyword' };
    if (qt.includes('hộp số')) return { tip: 'Hộp số: dùng để thay đổi mô men và giúp xe "chuyển động lùi".', tipType: 'keyword' };
    if (qt.includes('hệ thống lái')) return { tip: 'Hệ thống lái: dùng để "thay đổi hướng chuyển động" của xe.', tipType: 'keyword' };
    if (qt.includes('hệ thống phanh')) return { tip: 'Hệ thống phanh: dùng để "giảm tốc độ, dừng chuyển động" và giữ xe đứng yên trên dốc.', tipType: 'keyword' };
    if (qt.includes('ký hiệu') || qt.includes('hình vẽ')) {
      if (corr.includes('nước làm mát')) return { tip: 'Hình nhiệt kế trên gợn sóng màu đỏ = Nhiệt độ nước làm mát động cơ quá nóng.', tipType: 'pattern' };
      if (corr.includes('kiểm tra động cơ')) return { tip: 'Hình khối động cơ màu vàng = Báo hiệu cần kiểm tra động cơ (Check Engine).', tipType: 'pattern' };
      if (corr.includes('áp suất lốp')) return { tip: 'Hình mặt cắt lốp xe có dấu (!) màu vàng = Áp suất lốp không đủ (lốp non hơi).', tipType: 'pattern' };
      if (corr.includes('abs')) return { tip: 'Biểu tượng chữ ABS = Hệ thống chống bó cứng phanh (ABS) đang bị lỗi.', tipType: 'pattern' };
      if (corr.includes('hệ thống lái')) return { tip: 'Hình vô lăng kèm dấu (!) = Hệ thống lái đang gặp sự cố.', tipType: 'pattern' };
      if (corr.includes('kích')) return { tip: 'Thiết bị hình chữ X có tay quay = Con đội dùng để kích (nâng) xe khi thay lốp.', tipType: 'pattern' };
      if (corr.includes('phá cửa kính')) return { tip: 'Búa đầu nhọn màu đỏ = Búa thoát hiểm dùng để phá cửa kính khi khẩn cấp.', tipType: 'pattern' };
      if (corr.includes('chữa cháy')) return { tip: 'Bình màu đỏ = Bình chữa cháy dùng khi xe xảy ra hỏa hoạn.', tipType: 'pattern' };
      if (corr.includes('nguy hiểm')) return { tip: 'Nút bấm có hình 2 tam giác lồng nhau màu đỏ = Đèn cảnh báo nguy hiểm (đèn khẩn cấp).', tipType: 'pattern' };
      if (corr.includes('eco')) return { tip: 'Chữ ECO màu xanh lá = Chế độ lái tiết kiệm nhiên liệu đang bật.', tipType: 'pattern' };
    }
    if (corr.includes('cả hai ý trên') || corr.includes('ý 1 và ý 2') || corr.includes('ý 2 và ý 3')) {
      return { tip: 'Các câu về yêu cầu an toàn kỹ thuật: nếu các ý trên đều hợp lý -> chọn ý tổng hợp.', tipType: 'pattern' };
    }
    return { tip: '', tipType: 'keyword' };
  }

  // --- CHƯƠNG V: BIỂN BÁO (301-485) ---
  if (ch === 'Biển báo') {
    if (qt.includes('cấm xe cơ giới') && qt.includes('trừ xe máy')) {
      return {
        tip: 'Biển tròn viền đỏ vẽ hình ô tô con: cấm tất cả ô tô, xe tải, máy kéo đi vào; nhưng KHÔNG cấm xe máy 2 bánh và xe gắn máy.',
        tipType: 'pattern',
      };
    }
    if (qt.includes('quay đầu') && qt.includes('rẽ trái')) {
      return {
        tip: 'Quy tắc mới: Biển cấm rẽ trái KHÔNG cấm quay đầu; ngược lại biển cấm quay đầu cũng KHÔNG cấm rẽ trái (trừ khi biển vẽ cả 2 mũi tên bị gạch).',
        tipType: 'memory-rhyme',
      };
    }
    if (qt.includes('cấm đi ngược chiều')) {
      return {
        tip: 'Phân biệt 2 biển hay nhầm: Biển tròn NỀN ĐỎ có gạch ngang trắng = "Cấm đi ngược chiều"; Biển tròn NỀN TRẮNG viền đỏ = "Đường cấm".',
        tipType: 'pattern',
      };
    }
    if (qt.includes('ngày chẵn')) {
      return {
        tip: 'Mẹo nhớ gạch trắng: 1 gạch (I) = Cấm đỗ ngày LẺ; 2 gạch (II) = Cấm đỗ ngày CHẴN. Biển cấm đỗ cả ngày (không gạch) thì cấm luôn cả chẵn lẫn lẻ.',
        tipType: 'memory-rhyme',
      };
    }
    if (qt.includes('ngày lẻ')) {
      return {
        tip: 'Mẹo nhớ gạch trắng: 1 gạch (I) = Cấm đỗ ngày LẺ; 2 gạch (II) = Cấm đỗ ngày CHẴN (cộng thêm biển cấm đỗ thông thường).',
        tipType: 'memory-rhyme',
      };
    }
    if (qt.includes('stop') || (qt.includes('xe ưu tiên') && qt.includes('vẫn phải dừng'))) {
      return {
        tip: 'Biển hình bát giác chữ STOP: hiệu lực cao nhất trong các biển báo, mọi xe kể cả xe ưu tiên đều PHẢI dừng lại.',
        tipType: 'keyword',
      };
    }
    if (qt.includes('biển phụ') && qt.includes('mũi tên') && qt.includes('m')) {
      return {
        tip: 'Nhìn biển phụ hình chữ nhật: Có 2 mũi tên chỉ lên hai bên số mét = "Chiều dài đoạn đường"; Không có mũi tên = "Khoảng cách từ biển đến nơi hiệu lực".',
        tipType: 'memory-rhyme',
      };
    }
    if (qt.includes('kết thúc đường cao tốc')) {
      return {
        tip: 'Biển chỉ dẫn cao tốc thường có nền XANH LÁ: có vạch đỏ gạch chéo = "Kết thúc đường cao tốc".',
        tipType: 'pattern',
      };
    }
    if (qt.includes('tốc độ tối đa') && qt.includes('ban đêm')) {
      return {
        tip: 'Biển nền đen ghi chữ "ĐÊM 70" kèm khung giờ 22:00 – 5:00 = Tốc độ tối đa cho phép về ban đêm.',
        tipType: 'pattern',
      };
    }
    if (qt.includes('giao nhau với đường không ưu tiên') || qt.includes('giao nhau với đường ưu tiên')) {
      return {
        tip: 'Tam giác đỉnh CHÚC XUỐNG = Giao với đường ưu tiên (mình phải nhường). Tam giác đỉnh LÊN có mũi tên đậm = Giao với đường không ưu tiên (mình được ưu tiên).',
        tipType: 'memory-rhyme',
      };
    }
    if (qt.includes('hết tốc độ tối đa') || qt.includes('hết mọi lệnh cấm') || qt.includes('hết tốc độ tối thiểu')) {
      return {
        tip: 'Biển tròn nền trắng gạch đen: gạch đè lên số = hết tốc độ tối đa; gạch trơn không số = hết mọi lệnh cấm. Biển nền xanh gạch đỏ = hết tốc độ tối thiểu.',
        tipType: 'pattern',
      };
    }
    if (qt.includes('đường đôi') || qt.includes('kết thúc đường đôi')) {
      return {
        tip: 'Nhìn vị trí cục đen (dải phân cách) trong tam giác: Cục đen ở TRÊN = Bắt đầu đường đôi; Cục đen ở DƯỚI = Kết thúc đường đôi.',
        tipType: 'memory-rhyme',
      };
    }
    if (qt.includes('vạch') && (qt.includes('tim đường') || qt.includes('cùng chiều') || qt.includes('đè vạch'))) {
      return {
        tip: 'Nhớ màu và nét vạch kẻ đường: Vạch VÀNG chia 2 chiều ngược nhau (tim đường); Vạch TRẮNG chia các làn cùng chiều. Nét ĐỨT được đè qua, nét LIỀN cấm đè.',
        tipType: 'memory-rhyme',
      };
    }
    return { tip: '', tipType: 'pattern' };
  }

  // --- CHƯƠNG VI: SA HÌNH (486-600) ---
  if (ch === 'Sa hình') {
    if (qt.includes('thứ tự') && corr.includes('công an')) {
      return {
        tip: 'Xét thứ tự đi trước từ trên xuống: (1) Xe đã vào trong ngã tư trước; (2) Xe ưu tiên bật còi/đèn (Chữa cháy → Quân sự → Công an → Cứu thương); (3) Xe trên đường ưu tiên; (4) Bên phải trống → Rẽ phải → Đi thẳng → Rẽ trái.',
        tipType: 'memory-rhyme',
      };
    }
    if (qt.includes('thứ tự') && corr.includes('chữa cháy')) {
      return {
        tip: 'Thứ tự quyền ưu tiên của 4 loại xe (khi đang bật còi/đèn làm nhiệm vụ): Chữa cháy đi đầu → Quân sự → Công an → Cứu thương.',
        tipType: 'memory-rhyme',
      };
    }
    if (qt.includes('thứ tự') && corr.includes('quân sự')) {
      return {
        tip: 'Thứ tự xe ưu tiên: Chữa cháy → Quân sự → Công an → Cứu thương. (Ở đây Quân sự đứng trên Công an nên Quân sự đi trước).',
        tipType: 'memory-rhyme',
      };
    }
    if (qt.includes('vòng xuyến') || (qt.includes('nhường đường') && qt.includes('đảo'))) {
      return {
        tip: 'Tại ngã tư có biển báo đi theo vòng xuyến: xe sắp vào phải nhường đường cho xe đang đi đến từ BÊN TRÁI (đã ở trong vòng xuyến).',
        tipType: 'memory-rhyme',
      };
    }
    if (qt.includes('cảnh sát giao thông') || (qt.includes('tất cả các xe phải dừng lại') && corr.includes('dừng lại'))) {
      return {
        tip: 'Nhìn tay Cảnh sát giao thông: Giơ tay THẲNG ĐỨNG = tất cả các hướng dừng lại (trừ xe đã ở trong ngã tư); Dang NGANG 2 tay = xe bên phải và bên trái được đi, xe trước mặt và sau lưng dừng.',
        tipType: 'memory-rhyme',
      };
    }
    if (qt.includes('xe kéo nhau')) {
      return {
        tip: 'Ô tô không được kéo theo 2 xe một lúc, và không được kéo xe thô sơ/xe mô tô ba bánh hoặc kéo khi đang móc rơ moóc.',
        tipType: 'keyword',
      };
    }
    if (qt.includes('dừng đúng') && qt.includes('đường sắt')) {
      return {
        tip: 'Khi có tàu hỏa hoặc chuông/đèn đỏ đường sắt, phải dừng cách ray đường sắt gần nhất tối thiểu 5 mét.',
        tipType: 'memory-rhyme',
      };
    }
    if (qt.includes('lùi') || qt.includes('vượt') || qt.includes('chuyển làn')) {
      return {
        tip: 'Quy tắc an toàn sa hình: Không vượt tại ngã tư hoặc đè vạch liền vàng; gặp xe đang lùi hoặc xe container đang rẽ phải thì giảm tốc nhường đường.',
        tipType: 'pattern',
      };
    }
    return { tip: '', tipType: 'pattern' };
  }

  return { tip: '', tipType: 'keyword' };
}

// Process chapter by chapter
const allTips = [];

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
  console.log(`Chapter "${ch}": ${withTip}/${chQs.length} questions have tips`);
}

allTips.sort((a, b) => a.id - b.id);
fs.writeFileSync(path.resolve('src/data/tips.json'), JSON.stringify(allTips, null, 2), 'utf8');
console.log('Total tips entries:', allTips.length, 'Non-empty tips:', allTips.filter((t) => t.tip).length);
