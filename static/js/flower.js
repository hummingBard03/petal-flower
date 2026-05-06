function getImageUrls() {
  return JSON.parse(document.getElementById('imageData').dataset.urls);
}

async function generatePrompt() {
  const btn = document.getElementById('btnPrompt');
  btn.textContent = '✨ 生成中…';
  btn.disabled = true;
  try {
    const res = await fetch('/generate-prompt', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ images: getImageUrls() }),
    });
    const data = await res.json();
    document.getElementById('modalPrompt').textContent = data.prompt;
    document.getElementById('modalOverlay').classList.add('open');
  } catch {
    alert('プロンプトの生成に失敗しました。もう一度お試しください。');
  } finally {
    btn.textContent = '✨ プロンプト生成';
    btn.disabled = false;
  }
}

function closeModal(e) {
  if (e.target === document.getElementById('modalOverlay')) {
    document.getElementById('modalOverlay').classList.remove('open');
  }
}

async function copyPrompt() {
  const text = document.getElementById('modalPrompt').textContent;
  await navigator.clipboard.writeText(text);
  const btn = document.getElementById('btnCopy');
  btn.textContent = 'コピー済 ✓';
  setTimeout(() => { btn.textContent = 'コピー'; }, 2000);
}

async function copyScreenshot() {
  const btn = document.getElementById('btnShot');
  btn.textContent = '📷 キャプチャ中…';
  btn.disabled = true;

  const hide = ['flowerActions', 'backLink'];
  hide.forEach(id => document.getElementById(id).style.visibility = 'hidden');

  const flower = document.querySelector('.flower');
  flower.style.animationPlayState = 'paused';
  flower.querySelectorAll('*').forEach(el => el.style.animationPlayState = 'paused');

  try {
    const blob = await domtoimage.toBlob(document.body, {
      bgcolor: '#060608',
      width: window.innerWidth,
      height: window.innerHeight,
      style: { overflow: 'hidden' },
    });

    let label;
    try {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      label = 'コピー済 ✓';
    } catch {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'cosmos-flower.png';
      a.click();
      URL.revokeObjectURL(url);
      label = '保存済 ✓';
    }

    btn.textContent = label;
    setTimeout(() => { btn.textContent = '📷 コピー'; btn.disabled = false; }, 2000);
  } catch (e) {
    console.error(e);
    alert('キャプチャに失敗しました。');
    btn.textContent = '📷 コピー';
    btn.disabled = false;
  } finally {
    hide.forEach(id => document.getElementById(id).style.visibility = '');
    flower.style.animationPlayState = '';
    flower.querySelectorAll('*').forEach(el => el.style.animationPlayState = '');
  }
}
