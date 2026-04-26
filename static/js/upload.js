const compressed = {};

function compress(file) {
  return new Promise(resolve => {
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(img.src);
      const MAX = 1400;
      const scale = Math.min(1, MAX / Math.max(img.width, img.height));
      const w = Math.round(img.width * scale);
      const h = Math.round(img.height * scale);
      const canvas = document.createElement('canvas');
      canvas.width = w; canvas.height = h;
      canvas.getContext('2d').drawImage(img, 0, 0, w, h);
      canvas.toBlob(blob => resolve(blob), 'image/jpeg', 0.82);
    };
    img.src = URL.createObjectURL(file);
  });
}

async function pick(input, i) {
  const file = input.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    document.getElementById('prev' + i).src = e.target.result;
    document.getElementById('slot' + i).classList.add('filled');
  };
  reader.readAsDataURL(file);
  compressed[i] = await compress(file);
}

async function submitFlower(e) {
  e.preventDefault();
  const btn = document.querySelector('.btn-bloom');
  btn.textContent = '🌸 処理中…';
  btn.disabled = true;

  const fd = new FormData();
  for (let i = 1; i <= 9; i++) {
    if (compressed[i]) fd.append('image_' + i, compressed[i], 'petal' + i + '.jpg');
  }

  try {
    const res = await fetch('/upload', { method: 'POST', body: fd });
    const html = await res.text();
    document.open();
    document.write(html);
    document.close();
  } catch {
    btn.textContent = '花を咲かせる 🌸';
    btn.disabled = false;
    alert('アップロードに失敗しました。もう一度お試しください。');
  }
}
