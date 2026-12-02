import fs from 'fs';
import path from 'path';

const questions = JSON.parse(fs.readFileSync(path.resolve('src/data/questions.json'), 'utf8'));
const total = questions.length;

function pct(n, d) {
  return d === 0 ? '0.0%' : `${((n / d) * 100).toFixed(1)}%`;
}

function getCorrectOption(q) {
  return q.options[q.answer[0] - 1] || '';
}

function getDistractors(q) {
  return q.options.filter((_, idx) => !q.answer.includes(idx + 1));
}

// 1. Answer position distribution
const posCount = { 1: 0, 2: 0, 3: 0, 4: 0 };
for (const q of questions) {
  for (const a of q.answer) {
    posCount[a] = (posCount[a] || 0) + 1;
  }
}

// 2. "Cả hai ý trên" / "Cả ba ý trên" / "Ý 1 và ý 2"
const combinedKeywords = ['cả hai ý trên', 'cả ba ý trên', 'cả ba biển', 'cả hai biển', 'ý 1 và ý 2', 'ý 1 và ý 3', 'ý 2 và ý 3'];
const combinedStats = {};
for (const kw of combinedKeywords) {
  let appeared = 0;
  let correct = 0;
  for (const q of questions) {
    const matchIdx = q.options.findIndex((o) => o.toLowerCase().includes(kw));
    if (matchIdx !== -1) {
      appeared++;
      if (q.answer.includes(matchIdx + 1)) correct++;
    }
  }
  combinedStats[kw] = { appeared, correct };
}

// 3. Keywords in correct options vs distractors
const keywords = [
  'không được',
  'bị nghiêm cấm',
  'nghiêm cấm',
  'cấm',
  'nhường đường',
  'giảm tốc độ',
  'tốc độ tối đa',
  'khoảng cách an toàn',
  'quan sát',
  'luôn luôn',
  'tuyệt đối',
  'tăng tốc',
  'bắt buộc',
  'phải dừng lại',
  'đèn chiếu gần',
];

const kwStats = keywords.map((kw) => {
  let inCorrect = 0;
  let inDistractor = 0;
  let qWithKwInAnyOpt = 0;
  let qWithKwInCorrect = 0;

  for (const q of questions) {
    const corrText = getCorrectOption(q).toLowerCase();
    const distTexts = getDistractors(q).map((d) => d.toLowerCase());
    const hasInCorrect = corrText.includes(kw);
    const hasInDist = distTexts.some((d) => d.includes(kw));
    if (hasInCorrect) inCorrect++;
    if (hasInDist) inDistractor++;
    if (hasInCorrect || hasInDist) {
      qWithKwInAnyOpt++;
      if (hasInCorrect) qWithKwInCorrect++;
    }
  }
  return { kw, inCorrect, inDistractor, qWithKwInAnyOpt, qWithKwInCorrect };
});

// 4. Length comparison (longest option)
let longestIsCorrect = 0;
let longestCandidates = 0;
for (const q of questions) {
  if (q.options.length < 2) continue;
  const lens = q.options.map((o) => o.replace(/^\d+\.\s*/, '').length);
  const maxLen = Math.max(...lens);
  const minLen = Math.min(...lens);
  if (maxLen > minLen) {
    longestCandidates++;
    const maxIdx = lens.indexOf(maxLen) + 1;
    if (q.answer.includes(maxIdx)) longestIsCorrect++;
  }
}

// 5. Chapter breakdown
const byChapter = {};
for (const q of questions) {
  if (!byChapter[q.chapter]) byChapter[q.chapter] = [];
  byChapter[q.chapter].push(q);
}

// Build Markdown report
const lines = [
  '# Báo cáo phân tích thống kê 600 câu hỏi GPLX Hạng B (2025)',
  '',
  `Tổng số câu phân tích: **${total}** câu.`,
  '',
  '## 1. Phân bố theo chương',
  '',
  '| Chương | Số câu | Tỷ lệ | Số câu có hình |',
  '|---|---:|---:|---:|',
  ...Object.entries(byChapter).map(([ch, list]) => {
    const withImg = list.filter((q) => q.image !== null).length;
    return `| ${ch} | ${list.length} | ${pct(list.length, total)} | ${withImg} |`;
  }),
  '',
  '## 2. Phân bố vị trí đáp án đúng',
  '',
  '| Vị trí | Số câu | Tỷ lệ |',
  '|---|---:|---:|',
  ...[1, 2, 3, 4].map((pos) => `| Đáp án ${pos} | ${posCount[pos]} | ${pct(posCount[pos], total)} |`),
  '',
  '## 3. Tỷ lệ đúng của các phương án tổng hợp ("Cả hai/ba ý trên", "Ý 1 và ý 2"...)',
  '',
  '| Cụm từ trong đáp án | Số câu xuất hiện | Số câu là đáp án đúng | Tỷ lệ đúng khi xuất hiện |',
  '|---|---:|---:|---:|',
  ...Object.entries(combinedStats).map(
    ([kw, st]) => `| "${kw}" | ${st.appeared} | ${st.correct} | ${pct(st.correct, st.appeared)} |`
  ),
  '',
  '## 4. Thống kê từ khóa trong đáp án đúng vs đáp án nhiễu',
  '',
  '| Từ khóa | Số câu có trong đáp án đúng | Số câu có trong đáp án nhiễu | Tỷ lệ đúng khi xuất hiện |',
  '|---|---:|---:|---:|',
  ...kwStats.map(
    (s) =>
      `| "${s.kw}" | ${s.inCorrect} | ${s.inDistractor} | ${pct(s.qWithKwInCorrect, s.qWithKwInAnyOpt)} |`
  ),
  '',
  '## 5. Đặc điểm độ dài đáp án',
  '',
  `- Trong **${longestCandidates}** câu có độ dài các phương án khác nhau, phương án **dài nhất** là đáp án đúng ở **${longestIsCorrect}** câu (**${pct(longestIsCorrect, longestCandidates)}**).`,
  '',
  '## 6. Nhận xét thực tế để xây dựng mẹo (tips.json)',
  '',
  '- Các cụm từ an toàn/cấm tuyệt đối như `"bị nghiêm cấm"` (100% hoặc gần 100% đúng), `"không được phép"` / `"không được"` trong phần quy tắc thường là đáp án đúng, nhưng vẫn có ngoại lệ ở câu hỏi phủ định hoặc câu chọn hành vi sai.',
  '- Các phương án tổng hợp `"Cả hai ý trên"`, `"Cả ba ý trên"`, `"Ý 1 và ý 3"` có tỷ lệ đúng rất cao, nhưng không phải 100% (cần đọc kỹ để tránh bẫy các câu về độ tuổi, tốc độ, hoặc câu có 1 ý sai).',
  '- Phần Biển báo (185 câu) và Sa hình (115 câu) chiếm 50% bộ đề, cần học theo quy tắc hình dạng/màu sắc biển báo và 5 bước giải sa hình (Nhất chớm -> Nhì ưu -> Tam đường -> Tứ hướng).',
  '',
];

fs.writeFileSync(path.resolve('analysis-report.md'), lines.join('\n'), 'utf8');
console.log('Generated analysis-report.md successfully!');
