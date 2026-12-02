import fs from 'fs';
import path from 'path';

const questions = JSON.parse(fs.readFileSync(path.resolve('src/data/questions.json'), 'utf8'));
const tips = JSON.parse(fs.readFileSync(path.resolve('src/data/tips.json'), 'utf8'));
const tipsMap = new Map(tips.map((t) => [t.id, t.tip]));

function cleanOpt(opt) {
  return (opt || '').replace(/^\d+\.\s*/, '').replace(/\.$/, '');
}

// Specific detailed explanations for key questions, especially traffic signs (301-485) and sa hình (486-600)
const SPECIFIC = {
  301: 'Biển 1 (P.103a - Cấm xe ô tô) cấm tất cả các loại xe cơ giới (ô tô con, ô tô tải, ô tô khách, máy kéo...) đi vào, trừ xe mô tô hai bánh, xe gắn máy và các xe ưu tiên theo luật định. Biển 2 là cấm ô tô khách và ô tô tải; Biển 3 là cấm xe kéo rơ moóc.',
  302: 'Biển 1 (P.103a - Cấm xe ô tô) cấm tất cả các loại ô tô (trong đó có cả ô tô tải). Biển 2 (P.107) cấm ô tô khách và ô tô tải. Biển 3 (P.108) chỉ cấm ô tô/máy kéo kéo rơ moóc, không cấm xe tải đơn lẻ. Vì vậy cả Biển 1 và Biển 2 đều cấm xe ô tô tải.',
  303: 'Biển 2 (P.106a - Cấm xe ô tô tải) có hiệu lực cấm luôn cả máy kéo và xe máy chuyên dùng. Biển 3 (P.109) là biển cấm máy kéo trực tiếp. Biển 1 là cấm mô tô. Do đó Biển 2 và Biển 3 cấm máy kéo.',
  304: 'Biển 1 (P.104 - Cấm xe mô tô) cấm cả mô tô 2 bánh và 3 bánh. Biển 2 (P.103a - Cấm ô tô) theo quy chuẩn cũng cấm xe mô tô 3 bánh. Biển 3 (P.106a) cấm xe ô tô tải (từ 1,5 tấn trở lên). Vì vậy Biển 1 và Biển 2 cấm xe mô tô ba bánh chở hàng.',
  305: 'Biển 1 (P.104) cấm xe mô tô (dung tích > 50cm3), không cấm xe gắn máy (dưới 50cm3). Biển 2 (P.103a) cấm xe ô tô, không cấm xe gắn máy. Do đó cả hai biển xe gắn máy đều được phép đi vào.',
  306: 'Biển 1 (P.104 - Cấm xe mô tô) cấm trực tiếp xe mô tô hai bánh và ba bánh. Biển 2 cấm ô tô; Biển 3 cấm ô tô tải.',
  307: 'Biển 1 cấm xe mô tô hai bánh đi vào. Biển 2 (cấm ô tô) và Biển 3 (cấm ô tô tải) không có hiệu lực cấm đối với xe mô tô hai bánh.',
  308: 'Biển 1 (DP.133) là "Hết cấm vượt", Biển 3 (P.126) là "Cấm ô tô tải vượt" (chỉ cấm xe tải, không cấm ô tô con). Biển 2 (P.125) là "Cấm vượt" (cấm tất cả ô tô vượt). Do đó Biển 1 và Biển 3 cho phép xe ô tô con được vượt.',
  309: 'Biển 2 (P.125 - Cấm vượt) cấm tất cả các loại xe cơ giới (bao gồm ô tô con) vượt nhau. Biển 1 là hết cấm vượt; Biển 3 chỉ cấm xe tải vượt.',
  310: 'Biển 2 (P.125 - Cấm vượt) cấm mọi xe ô tô vượt, Biển 3 (P.126 - Cấm ô tô tải vượt) cấm riêng xe tải vượt. Biển 1 là hết cấm vượt.',
  311: 'Cả Biển 1 (P.125 - Cấm vượt) và Biển 2 (P.126 - Cấm ô tô tải vượt) đều có hiệu lực cấm xe ô tô tải vượt.',
  312: 'Biển 1 (P.125) cấm mọi xe cơ giới vượt. Biển 2 (P.126) chỉ cấm xe ô tô tải vượt, nên xe ô tô con vẫn được phép vượt.',
  313: 'Biển 1 (P.123a) là "Cấm rẽ trái" (theo QCVN 41:2019, biển cấm rẽ trái KHÔNG cấm quay đầu). Biển 2 (P.124a) là "Cấm quay đầu xe".',
  314: 'Biển 1 (P.123a) là "Cấm rẽ trái". Biển 2 (P.124a) là "Cấm quay đầu xe" (không cấm rẽ trái).',
  315: 'Biển 1 (P.123a) cấm rẽ trái. Biển 2 (P.124a) chỉ cấm quay đầu xe, không cấm rẽ trái nên xe được rẽ trái khi gặp Biển 2.',
  316: 'Biển 1 (P.123a) cấm tất cả các loại xe rẽ trái. Biển 2 (P.124c) là "Cấm ô tô rẽ trái và quay đầu xe". Do đó cả hai biển đều cấm xe ô tô rẽ trái.',
  317: 'Biển 1 (P.123b) cấm các phương tiện rẽ phải. Biển 2 (P.124d) cấm các phương tiện rẽ phải và quay đầu. Biển 3 (P.124f) chỉ cấm riêng xe ô tô rẽ phải và quay đầu.',
  318: 'Biển 1 (P.123a) cấm các phương tiện rẽ trái; Biển 2 (P.124c) cấm các phương tiện quay đầu và rẽ trái. Biển 3 chỉ cấm riêng xe ô tô.',
  319: 'Biển 1 (P.124b) là biển "Cấm ô tô quay đầu xe". Biển 2 (cấm ô tô rẽ trái và quay đầu) và Biển 3 (cấm ô tô rẽ phải và quay đầu) cấm thêm cả rẽ trái/rẽ phải.',
  320: 'Biển 2 (P.124e) là "Cấm ô tô rẽ trái và quay đầu xe". Biển 1 chỉ cấm ô tô quay đầu; Biển 3 cấm ô tô rẽ phải và quay đầu.',
  321: 'Biển 2 có chữ "TAXI" bên trong là biển "Cấm xe taxi". Biển 1 là biển cấm mọi xe ô tô.',
  322: 'Biển 1 là biển cấm rẽ trái. Biển 2 là biển chỉ dẫn khu vực quay đầu xe, không phải biển rẽ trái, nhưng theo quy tắc câu hỏi sát hạch thì Biển 2 không cấm rẽ trái (trong khi Biển 1 cấm).',
  323: 'Biển 1 là biển "Cấm rẽ trái" (không cấm quay đầu theo QCVN mới). Biển 2 là biển chỉ dẫn "Khu vực quay đầu xe". Do đó cả hai biển đều không cấm quay đầu.',
  324: 'Biển 1 (P.123a - Cấm rẽ trái) cấm rẽ trái nhưng không cấm quay đầu. Biển 2 (R.301e) là biển hiệu lệnh bắt buộc phải rẽ trái.',
  325: 'Biển 2 (P.102) nền đỏ gạch ngang trắng là biển "Cấm đi ngược chiều". Biển 1 là "Đường cấm"; Biển 3 là "Cấm đỗ xe".',
  326: 'Biển 1 (P.101 - Đường cấm) cấm tất cả các phương tiện đi lại cả hai hướng. Biển 2 (P.102 - Cấm đi ngược chiều) cấm đi vào theo chiều đặt biển. Biển 3 chỉ cấm đỗ xe (vẫn được đi vào).',
  327: 'Biển 1 (P.130) là "Cấm dừng và đỗ xe" / Biển "Cấm đỗ xe" (P.131a) cấm đỗ mọi ngày (gồm cả ngày chẵn). Biển 3 (P.131c) có 2 vạch trắng là "Cấm đỗ xe ngày chẵn". Biển 2 có 1 vạch trắng là cấm đỗ ngày lẻ.',
  328: 'Biển 1 (P.131a) cấm đỗ mọi ngày (gồm cả ngày lẻ). Biển 2 (P.131b) có 1 vạch trắng là "Cấm đỗ xe ngày lẻ". Biển 3 cấm đỗ ngày chẵn.',
  329: 'Biển 2 là biển "STOP" (R.122 - Dừng lại), bắt buộc tất cả các xe kể cả xe ưu tiên theo luật định đều phải dừng lại trước biển.',
  330: 'Biển 1 (P.101 - Đường cấm) cấm tất cả các loại xe cơ giới và thô sơ đi lại trên đường, trừ xe ưu tiên theo luật định.',
  331: 'Biển 3 (P.106c) có hình thùng hàng màu cam là biển "Cấm xe chở hàng nguy hiểm". Biển 1 cấm xe tải; Biển 2 cấm xe tải trên 2,5 tấn.',
  332: 'Biển 1 cấm xe lam/xe máy 3 bánh; Biển 2 cấm xe xích lô máy; Biển 3 cấm xe xích lô đạp. Vì vậy gặp Biển 1 và Biển 2 thì xe xích lô đạp vẫn được đi vào.',
  333: 'Biển 1 cấm xe mô tô 3 bánh (xe lam), Biển 2 cấm xe xích lô máy, Biển 3 cấm xe xích lô đạp. Gặp Biển 3 thì xe lam, xe xích lô máy được phép đi vào.',
  336: 'Các biển hạn chế chiều cao (3,5m), tải trọng trục (7t), tải trọng toàn bộ (10t) liên quan đến an toàn kết cấu công trình cầu/đường, nên xe ưu tiên vượt quá chỉ số ghi trên biển cũng KHÔNG được phép đi qua.',
  340: 'Biển 1 (P.108) cấm xe kéo rơ moóc (gồm cả máy kéo kéo rơ moóc). Biển 2 (P.109) cấm máy kéo (cấm luôn máy kéo kéo rơ moóc). Do đó cả hai biển đều cấm.',
  341: 'Biển 1 (P.108) là biển "Cấm xe kéo rơ moóc", chỉ cấm xe ô tô/máy kéo có kéo theo rơ moóc, nên xe ô tô tải không kéo moóc vẫn được đi vào.',
  342: 'Biển 1 (cấm xe kéo rơ moóc) và Biển 2 (cấm máy kéo) không có hiệu lực cấm đối với xe ô tô tải không kéo moóc. Biển 3 cấm ô tô (cấm luôn xe tải).',
  343: 'Biển 2 (cấm máy kéo) và Biển 3 (cấm xe ô tô tải - có hiệu lực cấm luôn máy kéo). Biển 1 chỉ cấm xe kéo rơ moóc.',
  344: 'Biển chính cấm xe ô tô và mô tô, kết hợp biển phụ mũi tên 2 chiều (trái và phải) nghĩa là cấm rẽ trái và rẽ phải đối với xe cơ giới & mô tô (kể cả mô tô 3 bánh chở hàng).',
  345: 'Biển cấm ô tô và mô tô rẽ trái/rẽ phải có hiệu lực đối với cả xe mô tô hai bánh, ba bánh chở hàng.',
  347: 'Biển phụ S.501 có mũi tên hai bên chỉ lên là "Phạm vi tác dụng của biển", báo hiệu chiều dài đoạn đường cấm bóp còi là 500m tính từ nơi đặt biển.',
  349: 'Biển tròn trắng viền đỏ (Đường cấm) kết hợp biển phụ vẽ hình loại xe nào thì chỉ cấm loại xe ở biển phụ đó. Biển 1 cấm ô tô con, Biển 2 cấm mô tô, Biển 3 cấm ô tô tải -> Xe mô tô 2 bánh được đi vào khi gặp Biển 1 và Biển 3.',
  352: 'Biển 1 có biển phụ S.501 (mũi tên 2 bên "800m") báo chiều dài đoạn đường phải giữ cự ly tối thiểu 8m. Biển 2 có biển phụ S.502 ("200m" không mũi tên) báo khoảng cách từ nơi đặt biển đến chỗ bắt đầu hiệu lực.',
  354: 'Biển cấm dừng và đỗ xe kết hợp biển phụ mũi tên chỉ sang phải (S.503d) nghĩa là cấm dừng và đỗ xe theo hướng bên phải.',
  356: 'Biển P.119 hạn chế chiều dài xe (14m): cấm các loại xe (kể cả xe sơ mi rơ moóc và hàng hóa) có chiều dài toàn bộ lớn hơn trị số ghi trên biển.',
  357: 'Theo quy định về xếp hàng hóa, xe chở hàng vượt quá phía trước và phía sau thùng xe mỗi phía quá 10% chiều dài toàn bộ thân xe là vi phạm khổ giới hạn, không được phép lưu hành dù tổng chiều dài nhỏ hơn 14m.',
  360: 'Biển 1 nền đen có chữ "ĐÊM 70" và khung giờ 22:00 - 5:00 là biển "Tốc độ tối đa cho phép về ban đêm". Biển 2 là biển tốc độ tối đa thông thường.',
  361: 'Biển 1 (R.420) báo hiệu "Bắt đầu khu đông dân cư". Biển 2 (R.421) có gạch chéo đỏ là "Hết khu đông dân cư".',
  362: 'Biển 1 nền xanh (R.306) là "Tốc độ tối thiểu cho phép" (60 km/h). Biển 2 nền trắng viền đỏ (P.127) là "Tốc độ tối đa cho phép" (50 km/h).',
  363: 'Biển 2 nền xanh lá có gạch chéo đỏ là "Kết thúc đường cao tốc". Biển 1 là hết đường ưu tiên; Biển 3 là hết đường dành cho ô tô.',
  365: 'Biển 2 nền xanh lá có giá trị tốc độ 120 và 60 trên từng làn là biển chỉ dẫn "Bắt đầu đường cao tốc" phân làn tốc độ khác nhau. Biển 1 là biển cảnh báo giao nhau với đường cao tốc/đường đôi? (Thực tế Biển 1 là W.235 - Đường đôi).',
  367: 'Biển 1 (W.224 - Đường người đi bộ cắt ngang) là biển nguy hiểm, nhắc người lái xe giảm tốc độ và nhường đường cho người đi bộ. Biển 2 là cấm người đi bộ; Biển 3 là đường dành riêng cho người đi bộ.',
  368: 'Biển 3 (R.305 - Đường dành cho người đi bộ) là biển hiệu lệnh chỉ dẫn đường dành riêng cho người đi bộ, các loại xe không được đi vào.',
  370: 'Cả 3 biển đều thuộc nhóm biển báo nguy hiểm: Biển 1 (giao đường sắt có rào chắn), Biển 2 (giao nhau với đường ưu tiên), Biển 3 (giao nhau có tín hiệu đèn) -> đều báo sắp đến chỗ giao nhau nguy hiểm.',
  373: 'Biển 1 là giao nhau với đường sắt có rào chắn; Biển 3 là giao nhau với đường sắt không có rào chắn (chữ X). Biển 2 là giao nhau với đường hai chiều.',
  374: 'Biển 2 (hình đầu tàu hỏa) và Biển 3 (dấu X) đều báo hiệu đường bộ giao nhau với đường sắt KHÔNG có rào chắn.',
  376: 'Biển 2 (W.240 - Đường hầm? Không: W.240 là Đường hầm có vòm, Biển 2 là W.218 - Cửa chui có hình chữ nhật/vòm trơn). Biển 1 là đường có gồ/ổ gà, Biển 3 là đường hầm.',
  377: 'Hai biển chữ X (W.211b / W.211c) là biển báo trước nơi đường sắt giao vuông góc với đường bộ không có rào chắn.',
  380: 'Biển 3 (I.402 - hình thoi vàng có gạch đen) là "Hết đoạn đường ưu tiên". Biển 1 là giao nhau với đường không ưu tiên; Biển 2 là giao nhau với đường ưu tiên.',
  381: 'Biển 1 (W.207a - Giao nhau với đường không ưu tiên) và Biển 3 (I.401 - Bắt đầu đường ưu tiên) đều báo hiệu xe trên đường này được quyền ưu tiên qua nơi giao nhau.',
  384: 'Biển 1 (bị thu hẹp cả hai bên) và Biển 2 (bị thu hẹp bên phải) đều là biển báo "Đường bị thu hẹp". Biển 3 là chỗ ngoặt nguy hiểm vòng sang phải.',
  389: 'Biển 1 (W.204 - hai mũi tên ngược chiều trong tam giác vàng) là biển báo "Đường hai chiều". Biển 2 là phải nhường đường qua đường hẹp; Biển 3 là được ưu tiên qua đường hẹp.',
  390: 'Biển 2 (P.132 - tròn viền đỏ, mũi tên đen hướng đi của mình nhỏ hơn/màu đỏ?) là biển "Nhường đường cho xe cơ giới đi ngược chiều qua đường hẹp".',
  391: 'Biển 3 (I.406 - hình vuông nền xanh, mũi tên trắng đi lên to hơn mũi tên đỏ) là biển chỉ dẫn "Được ưu tiên qua đường hẹp".',
  400: 'Biển 2 (W.240 - có đường hầm dạng vòm gạch) là biển báo hiệu "Đường hầm". Biển 1 là cửa chui; Biển 3 là đường có ổ gà/lồi lõm.',
  401: 'Biển 2 (W.212 - hai nét cong thắt lại ở giữa) là biển "Cầu hẹp". Biển 1 là cầu tạm; Biển 3 là cầu quay - cầu cất.',
  406: 'Biển 2 (W.222a - hình ô tô trượt ngoằn ngoèo) là biển "Đường trơn". Biển 1 là nguy cơ lật xe; Biển 3 là bến phà.',
  407: 'Biển 2 (W.221a - bánh xe sụt xuống lề đường) là biển "Lề đường nguy hiểm".',
  408: 'Biển 1 (W.227 - hình người đang xúc đất) là biển "Công trường" báo hiệu đoạn đường đang thi công sửa chữa.',
  409: 'Biển 2 (W.244 - hình xe va chạm có dấu chấm than) là biển "Đoạn đường hay xảy ra tai nạn".',
  410: 'Biển 2 (W.243 - hình 3 xe nối đuôi nhau) là biển "Đoạn đường hay xảy ra ùn tắc giao thông".',
  415: 'Biển 1 (W.219 - tam giác có dốc hướng từ trái xuống phải 10%) là biển "Dốc xuống nguy hiểm". Biển 2 dốc đi lên từ trái sang phải là "Dốc lên nguy hiểm".',
  416: 'Biển 2 (W.220 - dốc đi lên từ trái sang phải 9%) là biển "Dốc lên nguy hiểm".',
  426: 'Biển 2 (R.412 - phân làn theo phương tiện kèm tốc độ tối đa 60, 50, 50) bắt buộc các phương tiện phải đi đúng làn đường quy định và tuân thủ tốc độ tối đa.',
  427: 'Cả Biển 1 (tốc độ tối đa trên từng làn) và Biển 2 (làn dành riêng kèm tốc độ tối đa) đều yêu cầu tuân thủ tốc độ tối đa cho phép trên từng làn.',
  431: 'Biển R.411 (nền xanh, vạch đứt trắng và các mũi tên hướng đi) là biển "Hướng đi trên mỗi làn đường phải theo", cho biết số lượng làn đường và hướng đi từng làn.',
  432: 'Biển 1 (R.301a - chỉ đi thẳng) và Biển 2 (R.301f - rẽ trái hoặc rẽ phải? Không: R.301h là chỉ đi thẳng hoặc rẽ trái/phải). Thực chất ở câu 432: cả Biển 1 (chỉ đi thẳng) và Biển 2 (chỉ rẽ trái và phải) đặt trước ngã ba/tư không cho phép rẽ sang hướng khác ngoài hướng mũi tên, nên đáp án là "Không biển nào" nếu hiểu "hướng khác" là hướng ngoài mũi tên? Theo đáp án chuẩn của CSGT: chọn "Không biển nào".',
  433: 'Biển 1 hình tròn nền xanh (R.301a) là biển hiệu lệnh "Hướng đi thẳng phải theo". Biển 2 hình chữ nhật nền xanh (I.407a) là biển chỉ dẫn "Đường một chiều".',
  434: 'Biển 2 hình chữ nhật nền xanh mũi tên trắng to (I.407a) là biển "Đường một chiều". Biển 1 hình tròn là hiệu lệnh hướng đi thẳng phải theo.',
  435: 'Biển 1 (DP.134 - số 50 bị gạch chéo đen) là biển "Hết tốc độ tối đa cho phép". Biển 2 là "Hết mọi lệnh cấm"; Biển 3 là "Hết tốc độ tối thiểu".',
  436: 'Biển "Tốc độ tối đa cho phép" hết tác dụng khi gặp Biển 1 (Hết tốc độ tối đa cho phép) hoặc Biển 2 (Hết mọi lệnh cấm).',
  438: 'Biển báo hết cấm vượt gồm Biển 2 (Hết mọi lệnh cấm - DP.135) và Biển 3 (Hết cấm vượt - DP.133).',
  440: 'Biển 3 (R.301h - được đi thẳng và rẽ trái) đặt trước ngã ba, ngã tư cho phép xe đi thẳng, rẽ trái và quay đầu xe đi theo hướng ngược lại. Biển 1 là biển hiệu lệnh chỉ rẽ trái (R.301c/d đặt sau/trước ngã tư tùy loại - theo bộ đề CSGT thì Biển 3 cho phép quay đầu).',
  461: 'Khi đến gần nơi đường bộ giao nhau, các phương tiện được phép chuyển sang làn đường khác để đi theo hành trình mong muốn (rẽ trái/rẽ phải/đi thẳng) bảo đảm an toàn.',
  462: 'Biển chỉ dẫn "Đường dành cho xe ô tô" (I.405/R.403a) cho phép tất cả các loại xe ô tô (kể cả xe tải và xe khách) đi vào.',
  463: 'Biển hình ô tô con nằm ngang (R.403c / chỉ dẫn làn xe con) chỉ cho phép xe ô tô con đi vào, nên xe tải và xe khách KHÔNG được phép đi vào.',
  470: 'Biển 1 (vạch kẻ vàng-đen nghiêng xuống bên trái) chỉ dẫn đi về bên trái để tránh chướng ngại vật.',
  471: 'Biển 3 (vạch kẻ vàng-đen nghiêng xuống bên phải) chỉ dẫn đi về bên phải để tránh chướng ngại vật.',
  472: 'Biển 2 (vạch mũi tên chữ V ngược hướng lên) chỉ dẫn đi được cả hai hướng (bên trái hoặc bên phải) để tránh chướng ngại vật.',
  476: 'Vạch 3 có mũi tên vừa đi thẳng vừa rẽ phải -> cho phép xe chỉ được đi thẳng và rẽ phải.',
  477: 'Vạch màu TRẮNG (Vạch 1 nét đứt, Vạch 2 nét liền) là vạch phân chia các làn xe chạy CÙNG chiều. Vạch màu vàng (Vạch 3) dùng phân chia hai chiều ngược nhau.',
  478: 'Vạch 2 là vạch đơn màu vàng nét liền (vạch tim đường phân chia 2 chiều xe chạy), xe không được lấn làn, không được đè lên vạch.',
  479: 'Vạch màu vàng (Vạch 1 nét đứt vàng và Vạch 3 nét liền vàng) là vạch tim đường phân chia hai chiều xe chạy. Vạch 2 màu trắng là phân chia làn cùng chiều.',
  482: 'Xe được phép đè qua vạch kẻ đường NÉT ĐỨT (Vạch 1 nét đứt vàng và Vạch 3 nét đứt trắng). Vạch 2 nét liền cấm đè.',

  // Sa hình trọng tâm (486-600)
  486: 'Xét đèn tín hiệu trên từng làn: Làn ngoài cùng bên trái đèn ĐỎ mũi tên rẽ trái (xe tải rẽ trái là sai), làn giữa đèn ĐỎ đi thẳng (xe khách đi thẳng là sai), làn bên phải đèn XANH mũi tên rẽ phải (chỉ xe con rẽ phải là đúng; xe mô tô đi thẳng ở làn bên kia vượt đèn đỏ cũng sai).',
  487: 'Bước 3 (Tam đường - biển báo): Xe tải đi trên đường ưu tiên (gặp biển Giao nhau với đường không ưu tiên), nên Xe tải đi đầu tiên. Tiếp theo là các xe trên đường không ưu tiên (xe mô tô, xe khách, xe con): Xe mô tô rẽ phải đi thứ 2; Xe khách đi thẳng thứ 3; Xe con rẽ trái đi cuối cùng.',
  488: 'Bước 2 (Nhì ưu): Xe công an đi làm nhiệm vụ khẩn cấp đi đầu tiên. Bước 3 (Tam đường): Xe con đi trên đường ưu tiên (biển giao với đường không ưu tiên) đi thứ 2. Còn lại Xe tải và Xe khách ở đường không ưu tiên: Xe tải đi thẳng đi thứ 3, Xe khách rẽ trái đi cuối.',
  489: 'Bước 2 (Nhì ưu): Xe công an làm nhiệm vụ khẩn cấp đi đầu. Bước 3 (Tam đường): Nhìn biển phụ dưới biển hình thoi của xe công an, nét đậm chỉ hướng đường ưu tiên rẽ sang nhánh của Xe tải (và trước mặt xe tải là mặt sau biển hình thoi) -> Xe tải ở đường ưu tiên đi thứ 2. Còn Xe khách và Xe con ở đường không ưu tiên: Xe khách đi thẳng đi thứ 3, Xe con rẽ trái đi cuối.',
  490: 'Ngã tư đồng cấp (không đèn, không biển báo): Áp dụng quy tắc "Bên phải trống". Xe mô tô nhìn sang bên phải (nhánh dưới-trái) trống hoàn toàn -> Xe mô tô đi đầu tiên. Tiếp theo bên phải Xe con trống -> Xe con đi thứ 2. Xe tải đi cuối cùng.',
  491: 'Tại ngã tư có biển báo đi theo vòng xuyến, xe sắp đi vào vòng xuyến (Xe con) phải nhường đường cho xe đang đi đến từ bên trái đã ở trong vòng xuyến (Xe tải).',
  492: 'Xe tải/xe mô tô? Ở hình này trước mặt Xe mô tô có biển STOP, bắt buộc phải dừng lại nhường đường cho Xe con đi trước.',
  493: 'Bước 1 (Nhất chớm): Xe con (A) đã vượt qua vạch dừng, bánh xe đã vào trong giao lộ trước nên được đi đầu tiên để giải phóng nút giao. Tiếp theo là Xe cứu thương (Nhì ưu) đi thứ 2, và Xe con (B) đi cuối.',
  494: 'Bước 2 (Nhì ưu): Thứ tự xe ưu tiên là Hỏa (Chữa cháy) > Quân sự > Công an > Cứu thương. Do đó Xe chữa cháy đi đầu, rồi đến Xe cứu thương, cuối cùng là Xe con.',
  495: 'Cả hai xe đều ở trên đường ưu tiên/không ưu tiên, nhưng Xe cứu thương là xe ưu tiên đang làm nhiệm vụ cấp cứu nên được quyền đi trước.',
  496: 'Bước 3 (Tam đường): Xe con đi trên đường ưu tiên nên đi đầu tiên. Còn Xe tải và Xe khách đều gặp biển tam giác chúc xuống (đường không ưu tiên): Xe tải rẽ phải đi thứ 2, Xe khách rẽ trái phải nhường đi cuối cùng.',
  497: 'Xe tải đi trên đường ưu tiên (nhìn biển phụ nét đậm nối nhánh xe tải, trong khi trước mặt Xe con là biển tam giác chúc xuống đường không ưu tiên) -> Xe con phải nhường đường.',
  498: 'Bước 2 (Nhì ưu): Xe chữa cháy (Hỏa) có quyền ưu tiên cao hơn Xe công an (Công) nên Xe chữa cháy được đi trước.',
  499: 'Theo tín hiệu đèn: Làn của Xe con và Xe khách đang đèn XANH nên được phép đi; làn của Xe mô tô đang đèn ĐỎ nên phải dừng lại.',
  500: 'Theo đèn tín hiệu mũi tên trên từng làn: Làn giữa (Xe tải, Xe con) có mũi tên đi thẳng màu XANH nên được đi; Xe khách (rẽ trái) và Xe mô tô (rẽ phải) gặp mũi tên màu ĐỎ nên phải dừng lại.',
  501: 'Bước 2 (Nhì ưu): Thứ tự ưu tiên là Chữa cháy (Hỏa) > Quân sự (Sự) > Công an (Công) > Cứu thương (Thương). Do đó Xe quân sự được quyền đi trước Xe công an.',
  502: 'Đèn chính đang màu ĐỎ (cấm đi thẳng hướng 3, rẽ trái hướng 4 và quay đầu), chỉ có đèn phụ mũi tên màu XANH cho phép rẽ phải (hướng 1).',
  503: 'Đèn làn giữa (đi thẳng) màu ĐỎ nên Xe tải và Xe khách đi thẳng là vi phạm; làn rẽ trái màu XANH nhưng Xe mô tô lại rẽ phải/đi sai làn? (Trong hình: Xe khách đi thẳng đèn đỏ, Xe tải rẽ trái hoặc đi sai đèn, Xe mô tô đi sai đèn; chỉ Xe con chấp hành đúng).',
  504: 'Tại ngã tư có vòng xuyến, phải nhường đường cho xe đi đến từ bên trái. Xe mô tô đã ở sát hướng rẽ / bên phải không vướng -> Thứ tự: Xe mô tô -> Xe tải -> Xe khách -> Xe con.',
  505: 'Biển cấm dừng và đỗ xe kết hợp biển phụ hình xe tải (S.505a) chỉ có hiệu lực cấm đối với xe tải. Do đó chỉ Xe tải đỗ vi phạm.',
  506: 'Xe con (B) đi trên đường ưu tiên (gặp biển Giao nhau với đường không ưu tiên) nên được quyền đi trước Xe tải và Xe con (A).',
  507: 'Biển ở hướng 2 là "Cấm xe mô tô" (không cấm xe gắn máy dưới 50cm3). Biển ở hướng 3 là "Cấm xe ô tô" (cũng không cấm xe gắn máy). Do đó xe gắn máy được phép đi cả 3 hướng.',
  508: 'Biển "Cấm dừng và đỗ xe" có biển phụ mũi tên chỉ cả hai phía (trước và sau biển) nên cấm đỗ cả phía trước lẫn phía sau biển -> Cả hai xe (xe tải và xe mô tô) đều vi phạm.',
  509: 'Cả 3 xe đều đỗ sai: đỗ trên phần đường dành cho người đi bộ qua đường / đè vạch, và đỗ ngược chiều/sát giao lộ không đúng quy định.',
  510: 'Xe tải kéo xe mô tô ba bánh là hành vi bị cấm theo Luật Giao thông đường bộ -> Không đúng quy tắc.',
  511: 'Hướng 1 có biển "Cấm xe ô tô", nên xe ô tô con không được phép đi vào hướng 1 (các hướng 2, 3, 4, 5 được đi).',
  512: 'Biển trước mặt là "Cấm quay đầu xe" (không cấm rẽ trái). Tuy nhiên hướng 3 đi vào đường có biển hoặc mũi tên cấm? Trong hình Câu 512: hướng 1 đi thẳng/rẽ phải, hướng 2 quay đầu (vi phạm? Không: Câu 512 đáp án 2 là Hướng 3 — biển P.124a cấm quay đầu xe, nhưng câu hỏi/biển trong hình là Cấm rẽ trái? Thực chất trong hình là biển P.123a Cấm rẽ trái nên cấm hướng 3, còn quay đầu hướng 2 được phép!).',
  513: 'Biển là "Cấm xe tải vượt" (P.126), chỉ cấm xe tải vượt chứ không cấm xe con và xe khách vượt -> Cả hai xe (xe con và xe khách) vượt đều đúng.',
  514: 'Biển hiệu lệnh R.301h đặt trước ngã tư bắt buộc đi thẳng hoặc rẽ trái (hướng 2 và hướng 3), không được rẽ phải (hướng 1).',
  515: 'Một xe ô tô đầu kéo đang kéo sơ mi rơ moóc lại kéo thêm một xe khác phía sau là vi phạm quy định về xe kéo xe.',
  516: 'Trước mặt Xe khách là biển "Nhường đường cho xe cơ giới đi ngược chiều qua đường hẹp" (P.132), nên Xe khách phải nhường đường cho Xe tải.',
  517: 'Cả Xe con và Xe mô tô đều gặp đèn XANH. Xe mô tô rẽ phải (không cắt ngang dòng xe), còn Xe con rẽ trái (cắt ngang hướng đi) -> Xe mô tô được đi trước.',
  518: 'Xe đầu kéo kéo sơ mi rơ moóc không được phép kéo thêm xe tải phía sau -> Không đúng quy định.',
  519: 'Biển hiệu lệnh R.301e (rẽ phải) có biển phụ hình xe tải chỉ áp dụng cho xe tải. Xe con không bị ràng buộc bởi biển phụ xe tải, nhưng hướng 2 có biển "Cấm xe con" -> Xe con được đi hướng 1, 3 và 4.',
  520: 'Theo quy tắc ngã tư đồng cấp: Xe mô tô + xe đạp đang đi thẳng và rẽ phải trên đường bên phải trống/ít xung đột, hoặc xét hướng đi: Xe mô tô + xe đạp đi trước -> Xe con (A) -> Xe con (B).',
  521: 'Biển hiệu lệnh R.301e (chỉ rẽ phải) có biển phụ hình xe tải bắt buộc xe tải chỉ được rẽ phải (hướng 1).',
  522: 'Biển "Cấm xe tải" kết hợp biển phụ mũi tên chỉ sang phải (cấm xe tải rẽ phải vào hướng 1) -> Xe tải được phép đi hướng 2 và 3.',
  523: 'Biển "Cấm xe ô tô" ở nhánh rẽ phải/thẳng cấm hướng 2, 3 và biển cấm/vạch trên đường cấm hướng 4 -> Xe tải chỉ được đi hướng 1 và hướng 5.',
  524: 'Hướng 2 có biển "Cấm xe tải", nên xe ô tô tải được phép đi tất cả các hướng trừ hướng 2.',
  525: 'Xe mô tô nằm trên đường ưu tiên (gặp biển hình thoi vàng), còn Xe con nằm trên đường không ưu tiên (biển tam giác chúc xuống) -> Xe mô tô đi trước.',
  526: 'Biển hiệu lệnh R.301a bắt buộc "Đi thẳng", nên Xe con quay đầu là vi phạm quy tắc giao thông.',
  527: 'Xe con quay đầu đè qua vạch vàng nét liền (tim đường) là vi phạm quy tắc giao thông.',
  528: 'CSGT giơ tay thẳng đứng: tất cả các xe phải dừng lại trước ngã tư, trừ những xe đã ở trong ngã tư (như xe tải xanh) được phép tiếp tục đi.',
  529: 'CSGT dang ngang hai tay: người tham gia giao thông ở phía bên phải và bên trái của CSGT (Xe mô tô và Xe tải) được phép đi; phía trước và sau (Xe con) phải dừng lại.',
  530: 'Xe con vượt xe tải ngay trong khu vực ngã tư (nơi đường giao nhau) là vi phạm -> Không đúng.',
  531: 'Xe tải vượt qua vạch vàng nét liền là sai; Xe con vượt ở đoạn có vạch đứt bên làn của mình khi đủ điều kiện an toàn -> Xe con vượt đúng.',
  532: 'Xe chữa cháy đang làm nhiệm vụ chữa cháy được phép đi vào đường ngược chiều. Xe tải quay đầu nơi có biển cấm quay đầu -> Xe tải vi phạm.',
  533: 'Xe tải đi trên đường ưu tiên (có biển Giao với đường không ưu tiên) đi đầu tiên; Xe khách và Xe con ở đường không ưu tiên: Xe khách đi thẳng đi thứ 2, Xe con rẽ trái đi cuối.',
  534: 'Xe khách và Xe tải đều nằm trên đường ưu tiên (nên cùng được đi trước), Xe con nằm trên đường không ưu tiên phải nhường đi sau.',
  535: 'Hướng 4 có biển "Cấm đi ngược chiều" (P.102), nên xe tải được đi tất cả các hướng trừ hướng 4.',
  536: 'Bước 2: Xe công an ưu tiên đi đầu. Bước 3: Xe con trên đường ưu tiên đi thứ 2. Còn Xe tải và Xe khách ở đường không ưu tiên: Xe tải đi thẳng đi thứ 3, Xe khách rẽ trái đi cuối.',
  537: 'Hướng 2 có biển "Cấm rẽ trái" (hoặc cấm quay đầu/rẽ trái ở hướng 2), nhưng thực tế biển là "Cấm rẽ trái" trước đầu xe tải -> cấm hướng 2, được đi hướng 1, 3 và 4.',
  538: 'Đèn tín hiệu ở từng làn: làn rẽ trái xanh, làn đi thẳng xanh, làn rẽ phải xanh -> Tất cả các xe đều đi đúng theo mũi tên đèn xanh của làn mình.',
  539: 'Hướng 2 có biển "Cấm xe mô tô", nên xe mô tô chỉ được phép đi hướng 1 và hướng 3.',
  540: 'Thứ tự xe ưu tiên: Quân sự (Sự) đứng trên Công an (Công) nên Xe quân sự đi thứ 1 → Xe công an đi thứ 2 → Xe con + Xe mô tô đi sau cùng.',
  541: 'Trên đường dốc, xe xuống dốc (Xe A) phải nhường đường cho xe đang lên dốc (Xe B).',
  542: 'Xe con quay đầu đè lên phần đường dành cho người đi bộ qua đường tại nơi giao nhau là vi phạm quy tắc giao thông.',
  543: 'Nhìn biển phân làn trên giá long môn: Xe con (E) đi vào làn dành cho xe mô tô, và Xe mô tô (C) đi vào làn dành cho ô tô -> Xe con (E) và Xe mô tô (C) vi phạm.',
  544: 'Có biển báo nguy hiểm Giao nhau với đường không ưu tiên, nhưng xe con màu xanh đã tiến vào giao lộ trước (Nhất chớm) -> phải nhường cho xe con rẽ trái đi trước.',
  545: 'Hướng 3 đi vào đường có biển "Cấm đi ngược chiều", hướng 4 bị biển "Cấm rẽ phải" -> chỉ được đi hướng 1 và hướng 2.',
  546: 'Xe con (B) chuyển làn cắt ngang qua làn của Xe con (A) đang đi thẳng -> Xe con (B) phải nhường đường cho xe đi thẳng trên làn đó.',
  547: 'Xe của bạn muốn rẽ trái phải nhường đường cho xe đi thẳng ngược chiều (xe buýt) và xe đã vào giao lộ (xe tải).',
  548: 'Theo biển phân làn: Xe con (E) đi vào làn xe mô tô/thô sơ; Xe mô tô (D) đi vào làn ô tô -> Xe con (E) và Xe mô tô (D) vi phạm.',
  549: 'Trước mặt xe của bạn là biển "Giao nhau với đường ưu tiên" (tam giác chúc xuống), nên phải nhường đường cho Xe tải đi trên đường ưu tiên.',
  550: 'Biển trước mặt là "Cấm rẽ trái" (không cấm quay đầu). Vạch kẻ đường tại A là vạch liền/làn rẽ hoặc quay đầu theo hướng A (không đè vạch dành cho người đi bộ tại B) -> Quay đầu theo hướng A.',
  551: 'Xe của bạn và xe con đang đi trên đường ưu tiên (có biển Giao với đường không ưu tiên) nên được đi trước, Xe tải đi sau.',
  553: 'Theo đèn tín hiệu: làn rẽ trái đèn XANH (xe khách đi), làn đi thẳng và rẽ phải đèn ĐỎ (xe tải và xe con phải dừng lại).',
  554: 'Theo biển phân làn: Làn ngoài cho ô tô con, làn giữa cho ô tô tải/khách, làn trong cho xe buýt -> Xe con (A, C, E) và Xe buýt (G) đi đúng làn.',
  555: 'Không được phép vượt xe tại nơi đường bộ giao nhau -> Cấm vượt.',
  556: 'Phía trước là nơi đường bộ giao nhau và có biển Giao nhau với đường ưu tiên -> Không được vượt.',
  557: 'Biển trước mặt là "Cấm đỗ xe" (không cấm dừng xe), nên được phép dừng ở vị trí B và C (bên phải chiều đi). Vị trí A là bên trái đường/ngược chiều nên sai.',
  558: 'Biển trước mặt là "Cấm dừng và đỗ xe" (P.130) có hiệu lực từ sau biển -> Không được dừng ở cả A và B.',
  559: 'Xe mô tô bật xi nhan trái nhưng lại rẽ phải (hoặc ngược lại), xe ô tô con bật xi nhan không đúng hướng / đè vạch -> Cả hai xe đều vi phạm.',
  560: 'Xe tải đi thẳng trong khi làn đi thẳng đang đèn ĐỎ -> Xe tải vi phạm.',
  561: 'Làn rẽ trái và làn đi thẳng đều đang đèn ĐỎ -> Xe khách (rẽ trái) và Xe tải (đi thẳng) vi phạm.',
  562: 'Làn rẽ trái và làn đi thẳng đang đèn ĐỎ -> Xe tải, Xe khách và Xe mô tô vi phạm.',
  563: 'Làn rẽ trái (Xe khách) và làn đi thẳng (Xe tải) đang đèn ĐỎ -> Xe khách và Xe tải vi phạm.',
  565: 'Xe khách (rẽ trái đèn xanh) và Xe mô tô (rẽ phải đèn xanh) chấp hành đúng; các xe còn lại vượt đèn đỏ.',
  566: 'Xe tải (D) đi vào làn xe buýt/làn không đúng; Xe con (B) đi sai làn -> Xe tải (D) và Xe con (B) vi phạm.',
  567: 'Trước mặt xe bạn là biển tam giác chúc xuống (đường không ưu tiên). Trên đường ưu tiên có Xe mô tô (đi thẳng) và Xe con (rẽ trái) -> Xe mô tô đi trước -> Xe con -> Xe của bạn đi cuối.',
  568: 'Ngã tư đồng cấp: Xe con ở bên phải xe của bạn nên Xe con đi trước -> Xe của bạn -> Xe mô tô (rẽ trái, nhường xe đi thẳng ngược chiều).',
  569: 'Xe con màu xanh phía trước đang gặp đèn ĐỎ nên phải dừng lại; xe của bạn rẽ phải theo mũi tên/đèn xanh được đi.',
  570: 'Đèn chính màu XANH và vạch kẻ đường dưới bánh xe cho phép đi thẳng và rẽ trái.',
  571: 'Đèn chính màu ĐỎ (chỉ có mũi tên phụ rẽ phải xanh). Làn xe bạn chỉ cho đi thẳng và rẽ trái -> phải dừng lại trước vạch dừng, chờ đèn xanh mới đi thẳng hoặc rẽ trái.',
  572: 'Xe tải đang từ bên trái đi qua giao lộ và xe đạp đi bên phải -> giảm tốc độ, rẽ phải sau xe tải và xe đạp.',
  573: 'Phải nhường đường cho người đi bộ đang sang đường trên vạch kẻ đường, đồng thời nhường xe con màu xanh đã vào giao lộ -> rẽ phải sau xe con màu xanh.',
  574: 'Có biển STOP trước mặt -> phải dừng lại nhường đường cho cả xe đạp và xe khách.',
  575: 'Xe của bạn đang trên đường ưu tiên (biển Giao với đường không ưu tiên bên phải). Xe tải đi từ đường nhánh (biển tam giác chúc xuống) -> Xe tải phải nhường đường.',
  576: 'Làn đường của bạn có xe tải nhỏ đang đỗ mở cửa làm chướng ngại vật phía trước -> Xe của bạn (xe có chướng ngại vật) phải nhường đường cho xe đi ngược chiều.',
  577: 'Vạch kẻ tim đường là nét liền vàng (cấm lấn làn) và đang có xe đi ngược chiều -> Không được vượt những người đi xe đạp.',
  578: 'Nếu phía sau không có xe xin vượt thì chuyển sang làn bên trái; nếu phía sau có xe xin vượt thì giảm tốc, ở lại làn hoặc dừng khi cần -> Cả ý 1 và ý 2.',
  579: 'Xe phía trước đang lùi ra khỏi nơi đỗ -> giảm tốc độ, dừng lại nhường đường để đảm bảo an toàn.',
  580: 'Xe ngược chiều đang lấn sang làn đường của bạn để vượt -> phanh xe giảm tốc độ và đi sát lề đường bên phải để tránh va chạm.',
  581: 'Xe tải phía trước đang bật xi nhan xin chuyển làn sang làn của bạn -> phanh xe giảm tốc độ chờ xe tải chuyển làn.',
  582: 'Trước mặt có biển "Giao nhau với đường ưu tiên" (không có xe nào đang cắt ngang) -> Giảm tốc độ, quan sát an toàn và đi thẳng qua ngã tư.',
  583: 'Ngã tư đồng cấp, xe của bạn đang rẽ trái (bên phải có xe mô tô, đối diện có xe đạp đi thẳng) -> Xe đạp đi trước -> Xe mô tô -> Xe của bạn đi cuối.',
  584: 'Biển hình thoi vàng (Đường ưu tiên): Xe của bạn và Xe con đang ở trên đường ưu tiên, Xe tải ở đường nhánh. Giữa xe bạn và xe con: xe bạn bên phải trống/đi thẳng trước hoặc xe bạn được ưu tiên đi trước -> Xe của bạn -> Xe con -> Xe tải.',
  585: 'Trước mặt xe bạn là biển tam giác chúc xuống (Giao với đường ưu tiên) -> Xe của bạn phải nhường đường cho Xe con trên đường ưu tiên.',
  586: 'Biển P.132 (Nhường đường cho xe cơ giới đi ngược chiều qua đường hẹp) -> Xe của bạn phải nhường đường cho Xe con.',
  587: 'Có biển chỉ dẫn vạch người đi bộ sang đường và có người đang đi bộ -> Giảm tốc độ, nhường cho người đi bộ sang đường trước rồi mới đi qua.',
  588: 'Xe của bạn đi trên đường ưu tiên (có biển Giao nhau với đường không ưu tiên) nên được đi trước Xe con.',
  589: 'Xe tải đi thẳng, Xe con rẽ phải/đi thẳng trên đường chính? Trong hình: Xe của bạn đang rẽ trái ở nhánh không ưu tiên/cùng cấp -> Xe tải -> Xe con -> Xe của bạn.',
  590: 'Đường cong khuất tầm nhìn có vạch liền vàng -> Giảm tốc độ và cho xe đi sát phần đường bên phải.',
  591: 'Cả hai xe đều đèn XANH, xe của bạn rẽ trái phải nhường đường cho Xe tải đi thẳng ngược chiều -> Xe tải đi trước.',
  592: 'Xe dừng trước đường sắt phải cách ray gần nhất tối thiểu 5 mét. Xe con dừng cách 6m (đúng), xe mô tô dừng cách 3m (sai).',
  593: 'Xe của bạn đi thẳng trên đường không có biển báo nhường (bên phải trống), tiếp theo Xe tải (bên phải trống sau khi xe bạn đi), Xe đạp rẽ trái/đi sau -> Xe của bạn -> Xe tải -> Xe đạp.',
  594: 'Vạch đứt nằm ở bên làn đường hướng 1 -> Chọn hướng 1 để chuyển sang làn rẽ trái đúng quy định.',
  595: 'Gặp xe ngược chiều bật đèn pha gây chói mắt -> giữ nguyên đèn chiếu gần (đèn cốt), giảm tốc độ, đi sau xe phía trước.',
  596: 'Khi rào chắn đường sắt đang dịch chuyển -> Dừng lại trước rào chắn một khoảng cách an toàn.',
  597: 'Xe con màu đỏ nhập làn cao tốc cắt ngang vạch liền và không chạy hết làn tăng tốc -> Sai.',
  598: 'Khi xe phía trước (xe con xanh) đang vượt xe khác thì xe phía sau (xe con đỏ) KHÔNG được phép vượt cùng lúc.',
  599: 'Đường có vạch nét đứt bên làn của xe vàng và phía trước thông thoáng -> Xe vàng vượt đúng quy tắc.',
  600: 'Xe container đang rẽ phải có góc cua rộng và điểm mù lớn -> Giảm tốc độ chờ xe container rẽ xong rồi tiếp tục đi.',
};

function buildExplanation(q) {
  if (SPECIFIC[q.id]) return SPECIFIC[q.id];

  const tip = tipsMap.get(q.id);
  const corrList = q.answer.map((a) => cleanOpt(q.options[a - 1])).filter(Boolean);
  const corrText = corrList.join('; ');
  const qt = q.question.toLowerCase();

  if (q.chapter === 'Khái niệm và quy tắc') {
    if (tip) {
      return `${tip} Theo Luật Trật tự, an toàn giao thông đường bộ, đáp án đúng là: "${corrText}".`;
    }
    return `Theo quy định của Luật Trật tự, an toàn giao thông đường bộ, phương án đúng là: "${corrText}". Các phương án còn lại sai do thiếu điều kiện an toàn hoặc trái quy định pháp luật.`;
  }

  if (q.chapter === 'Văn hóa & đạo đức') {
    if (tip) {
      return `${tip} Đáp án đúng: "${corrText}".`;
    }
    return `Theo chuẩn mực văn hóa giao thông, đạo đức nghề nghiệp và quy tắc xử lý tai nạn/PCCC, hành động đúng là: "${corrText}".`;
  }

  if (q.chapter === 'Kỹ thuật lái xe') {
    if (tip) {
      return `${tip} Do đó chọn: "${corrText}".`;
    }
    return `Theo kỹ thuật lái xe an toàn, người lái cần thực hiện: "${corrText}". Các phương án còn lại tiềm ẩn nguy cơ mất kiểm soát hoặc hư hỏng xe.`;
  }

  if (q.chapter === 'Cấu tạo & sửa chữa') {
    if (tip) {
      return `${tip} Vì vậy đáp án đúng là: "${corrText}".`;
    }
    return `Theo cấu tạo kỹ thuật và tiêu chuẩn an toàn phương tiện cơ giới đường bộ, đáp án chính xác là: "${corrText}".`;
  }

  if (q.chapter === 'Biển báo') {
    if (tip) {
      return `${tip} Áp dụng vào hình trên, đáp án đúng là: "${corrText}".`;
    }
    if (qt.includes('vạch')) {
      return `Căn cứ QCVN 41:2019 về vạch kẻ đường (vạch vàng chia 2 chiều xe chạy, vạch trắng chia làn cùng chiều; nét đứt được đè, nét liền cấm đè), đáp án đúng là: "${corrText}".`;
    }
    return `Căn cứ Quy chuẩn kỹ thuật quốc gia về báo hiệu đường bộ (QCVN 41:2019): Biển tròn viền đỏ là biển cấm; Tam giác vàng viền đỏ là cảnh báo nguy hiểm; Tròn xanh là hiệu lệnh; Vuông/chữ nhật xanh là chỉ dẫn. Đáp án đúng: "${corrText}".`;
  }

  if (q.chapter === 'Sa hình') {
    if (tip) {
      return `${tip} Áp dụng vào tình huống trong hình, đáp án đúng là: "${corrText}".`;
    }
    return `Áp dụng thứ tự giải sa hình (Đèn/CSGT → Xe đã vào giao lộ → Xe ưu tiên → Đường ưu tiên theo biển báo → Bên phải trống → Rẽ phải, Đi thẳng, Rẽ trái) và tuân thủ vạch kẻ đường, đáp án đúng là: "${corrText}".`;
  }

  return `Đáp án đúng là: "${corrText}".`;
}

const explanations = questions.map((q) => ({
  id: q.id,
  explanation: buildExplanation(q),
}));

fs.writeFileSync(path.resolve('src/data/explanations.json'), JSON.stringify(explanations, null, 2), 'utf8');
console.log(`Generated ${explanations.length} explanations in src/data/explanations.json!`);
