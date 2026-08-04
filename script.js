const fields = [...document.querySelectorAll('textarea, select, input[type="checkbox"]')];
const output = document.querySelector('#prompt-output');
const counter = document.querySelector('#field-count');
const toast = document.querySelector('#toast');

const basePrompt = `請創作一張正方形比例（1:1）的母親節輕Q版紀念肖像插畫。

圖片主角只能有媽媽一人，不要出現孩子、爸爸或其他人物。請嚴格依照以下描述繪製，不要只依年齡、個性或「媽媽感」自行想像，也不要擅自把人物畫得更年輕、更瘦、更漂亮、髮量更多或改變眼鏡。

這是一張「溫馨手繪繪本風＋可愛Q版人物」插畫，不追求照片級寫實或五官一模一樣，而是把媽媽最有辨識度的外貌、姿勢與神韻轉化成可愛角色。頭部明顯放大、身體適度縮短與簡化，但仍要看得出是成年媽媽，不要畫成少女、小女孩或只有巨大頭部的玩偶。`;

const ending = `畫風要求：溫馨、活潑的手繪繪本風；可愛Q版人物設計；頭身比例約 1：3～1：3.5；五官圓潤可愛；色彩柔和溫暖、有故事感，背景簡潔。請保留真實年齡、臉型、髮型、髮量、眼鏡、身材與神韻。

構圖要求：正方形 1：1、媽媽單人肖像，建議半身或四分之三身；人物完整呈現、不裁切頭部；不出現孩子、爸爸或其他人物；不加入文字、Logo 或浮水印。

請避免：把媽媽美化成廣告模特兒、擅自增加髮量、畫得比實際更年輕、把皺紋全部消失、刻意瘦身、改變真實身材、加入未描述的飾品或妝容、把自然白髮全部消失。請保留媽媽最自然、最真實的樣子。

最後請依照以上所有描述，創作一張充滿溫暖、自然、具有生活感的母親節Q版紀念肖像，優先保留媽媽最有辨識度的外貌與神韻，而非刻意美化或理想化。讓熟悉媽媽的人一眼就能感受到：「這就是她」。`;

function buildPrompt() {
  const completed = fields.filter(field => field.type === 'checkbox' ? field.checked : field.value.trim());
  counter.textContent = `已填寫 ${completed.length} / ${fields.length} 個欄位`;
  if (!completed.length) {
    output.textContent = '請從左側開始填寫，這裡會自動整理出一份完整的繪圖提示詞。';
    output.classList.add('empty');
    return '';
  }
  const normalFields = completed.filter(field => field.type !== 'checkbox');
  const checkedGroups = [...document.querySelectorAll('.chip-choices')].map(group => {
    const values = [...group.querySelectorAll('input:checked')].map(input => input.value);
    return values.length ? `【${group.dataset.label}】\n${values.join('、')}` : '';
  }).filter(Boolean);
  const details = [...normalFields.map(field => `【${field.dataset.label}】\n${field.value.trim()}`), ...checkedGroups].join('\n\n');
  const prompt = `${basePrompt}\n\n${details}\n\n${ending}`;
  output.textContent = prompt;
  output.classList.remove('empty');
  return prompt;
}

fields.forEach(field => field.addEventListener('input', buildPrompt));

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  window.setTimeout(() => toast.classList.remove('show'), 2200);
}

document.querySelector('#copy-button').addEventListener('click', async () => {
  const prompt = buildPrompt();
  if (!prompt) return showToast('請先填寫至少一個欄位');
  try {
    await navigator.clipboard.writeText(prompt);
    showToast('已複製提示詞');
  } catch {
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(output);
    selection.removeAllRanges();
    selection.addRange(range);
    showToast('提示詞已選取，請按 Command + C 複製');
  }
});

document.querySelector('#chatgpt-button').addEventListener('click', () => {
  const prompt = buildPrompt();
  if (!prompt) return showToast('請先填寫至少一個欄位');
  navigator.clipboard?.writeText(prompt);
  window.open(`https://chatgpt.com/?q=${encodeURIComponent(prompt)}`, '_blank', 'noopener,noreferrer');
  showToast('已開啟 ChatGPT，提示詞也已複製');
});

buildPrompt();
