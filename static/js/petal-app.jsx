// petal-app.jsx
// Editorial / magazine vibe · warm off-white + terracotta
// Wired to Flask: POST /upload → {images:[...]} · POST /generate-prompt → {prompt:"..."}

const { useState, useRef, useCallback, useEffect } = React;

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "palette": "terracotta"
}/*EDITMODE-END*/;

const PAPER_PALETTES = {
  terracotta: { accent: '#c95d3e', accentSoft: '#f4ddd2' },
  sage:       { accent: '#5a7a5e', accentSoft: '#dde6dd' },
  cobalt:     { accent: '#3a5fb8', accentSoft: '#dae0f0' },
  charcoal:   { accent: '#2a2724', accentSoft: '#e0ddd6' },
};

const PAPER = {
  bg: '#f6f4ef',
  surface: '#ffffff',
  fg: '#1a1815',
  mute: '#7a7468',
  faint: '#a8a195',
  line: '#e2dccf',
  lineSoft: 'rgba(26,24,21,0.08)',
};

if (!document.getElementById('petal-proto-styles')) {
  const s = document.createElement('style');
  s.id = 'petal-proto-styles';
  s.textContent = `
    *, *::before, *::after { box-sizing: border-box; }

    .pf-slot {
      position: relative; background: #fff;
      border: 1px solid ${PAPER.line};
      transition: border-color .22s ease, transform .22s ease, box-shadow .22s ease;
      cursor: pointer; overflow: hidden;
    }
    .pf-slot:hover {
      border-color: var(--accent);
      transform: translateY(-1px);
      box-shadow: 0 6px 20px rgba(26,24,21,0.06);
    }
    .pf-slot.empty { border-style: dashed; }
    .pf-slot.filled { border-style: solid; border-color: var(--accent); }

    .pf-pager-item {
      cursor: pointer; padding: 4px 0; transition: color .18s;
      border-bottom: 1px solid transparent;
    }
    .pf-pager-item:hover:not(.disabled) { color: var(--accent); }
    .pf-pager-item.active { color: var(--accent); border-bottom-color: var(--accent); }
    .pf-pager-item.disabled { opacity: 0.32; cursor: default; }

    .pf-btn {
      appearance: none; cursor: pointer; font-family: Spectral, serif;
      white-space: nowrap;
      transition: background-color .18s ease, color .18s ease,
                  border-color .18s ease, transform .18s ease;
    }
    .pf-btn:hover:not(:disabled) { transform: translateY(-1px); }
    .pf-btn:active:not(:disabled) { transform: translateY(0); }
    .pf-btn:disabled { opacity: 0.4; cursor: default; }

    .pf-btn-primary {
      background: var(--accent); color: ${PAPER.bg};
      border: 1px solid var(--accent);
      padding: 11px 22px; font-size: 14px; font-style: italic;
      letter-spacing: 0.04em;
    }
    .pf-btn-primary:hover:not(:disabled) { background: var(--accent-dim); border-color: var(--accent-dim); }

    .pf-btn-ghost {
      background: transparent; color: ${PAPER.fg};
      border: 1px solid ${PAPER.line};
      padding: 9px 16px; font-size: 13px;
    }
    .pf-btn-ghost:hover:not(:disabled) { border-color: var(--accent); color: var(--accent); }

    .pf-btn-ink {
      background: ${PAPER.fg}; color: ${PAPER.bg};
      border: 1px solid ${PAPER.fg};
      padding: 9px 18px; font-size: 13px; font-style: italic;
    }
    .pf-btn-ink:hover:not(:disabled) { background: var(--accent); border-color: var(--accent); }

    .pf-x {
      width: 26px; height: 26px; border-radius: 50%; border: none; background: transparent;
      color: ${PAPER.mute}; cursor: pointer; font-size: 14px; line-height: 26px;
      transition: background .15s, color .15s;
    }
    .pf-x:hover { background: ${PAPER.lineSoft}; color: ${PAPER.fg}; }

    .pf-pet { transition: transform .35s ease, filter .35s ease; }
    .pf-pet:hover { transform: scale(1.04); filter: brightness(1.05); z-index: 5; }

    .pf-link {
      color: ${PAPER.mute}; text-decoration: none;
      border-bottom: 1px solid transparent; transition: color .15s, border-color .15s;
      font-style: italic;
    }
    .pf-link:hover { color: var(--accent); border-bottom-color: var(--accent); }

    .pf-compose {
      display: grid; grid-template-columns: 1.05fr 1fr; gap: 56px;
      max-width: 1080px; margin: 0 auto; width: 100%;
      padding: 36px 40px 48px; align-items: start;
    }
    .pf-compose > section:first-child { position: sticky; top: 24px; }

    @media (max-width: 1000px) {
      .pf-compose { grid-template-columns: 1fr; gap: 40px; padding: 28px 28px 40px; }
      .pf-compose > section:first-child { position: static; }
      .pf-header {
        grid-template-columns: auto 1fr !important;
        grid-template-rows: auto auto; row-gap: 12px;
        padding-left: 28px !important; padding-right: 28px !important;
      }
      .pf-header > :nth-child(1) { grid-column: 1; grid-row: 1; }
      .pf-header > :nth-child(2) { grid-column: 2; grid-row: 1; justify-self: end; }
      .pf-header > :nth-child(3) { grid-column: 1 / span 2; grid-row: 2; }
      .pf-bloom, .pf-footer { padding-left: 28px !important; padding-right: 28px !important; }
      .pf-pager { flex-wrap: wrap; gap: 14px 18px !important; justify-content: flex-start !important; }
    }
    @media (max-width: 640px) {
      .pf-compose { padding: 22px 20px 32px; }
      .pf-grid8 { grid-template-columns: repeat(2, 1fr) !important; }
      .pf-header { grid-template-columns: 1fr !important; gap: 10px !important; }
      .pf-pager { justify-content: flex-start !important; }
      .pf-bloom-actions { flex-direction: column; align-items: stretch !important; gap: 10px; }
      .pf-bloom-actions > div { display: flex; gap: 8px; }
    }
  `;
  document.head.appendChild(s);
}

// — Image compression (1400px max, JPEG 0.82)
function compress(file) {
  return new Promise(resolve => {
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(img.src);
      const MAX = 1400;
      const scale = Math.min(1, MAX / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(blob => resolve(blob), 'image/jpeg', 0.82);
    };
    img.src = URL.createObjectURL(file);
  });
}

// — Header
function PaperHeader({ screen, setScreen, hasUploaded }) {
  const items = [
    { key: 'upload', num: 'I',   name: 'Compose', disabled: false },
    { key: 'bloom',  num: 'II',  name: 'Bloom',   disabled: !hasUploaded },
    { key: 'modal',  num: 'III', name: 'Prompt',  disabled: !hasUploaded },
  ];
  return (
    <header className="pf-header" style={{
      maxWidth: 1080, margin: '0 auto', width: '100%',
      padding: '28px 40px 18px',
      display: 'grid', gridTemplateColumns: '1fr auto 1fr',
      alignItems: 'center', gap: 24,
      borderBottom: `1px solid ${PAPER.line}`,
    }}>
      <div style={{
        fontFamily: 'IBM Plex Mono, monospace', fontSize: 10,
        letterSpacing: '0.18em', textTransform: 'uppercase', color: PAPER.mute,
      }}>Vol. 03 &middot; Issue 09</div>
      <div style={{
        fontFamily: 'Spectral, serif', fontWeight: 500,
        fontSize: 19, letterSpacing: '0.04em', textAlign: 'center', fontStyle: 'italic',
      }}>Cosmos&nbsp;&middot;&nbsp;Petal&nbsp;Worlds</div>
      <nav className="pf-pager" style={{
        display: 'flex', gap: 22, justifyContent: 'flex-end',
        fontFamily: 'IBM Plex Mono, monospace', fontSize: 10,
        letterSpacing: '0.16em', textTransform: 'uppercase', color: PAPER.faint,
      }}>
        {items.map(it => (
          <span key={it.key}
                className={`pf-pager-item ${screen === it.key ? 'active' : ''} ${it.disabled ? 'disabled' : ''}`}
                onClick={() => !it.disabled && setScreen(it.key)}>
            {it.num}<span style={{ opacity: 0.4 }}> &middot; </span>{it.name}
          </span>
        ))}
      </nav>
    </header>
  );
}

// — Single upload slot (petal or center)
function UploadSlot({ index, preview, isCenter, onClick }) {
  const num = isCenter ? '花芯' : ['I','II','III','IV','V','VI','VII','VIII'][index];
  const isFilled = !!preview;
  return (
    <figure
      className={`pf-slot ${isFilled ? 'filled' : 'empty'}`}
      style={{ margin: 0, aspectRatio: '1', borderRadius: isCenter ? '50%' : 0 }}
      onClick={onClick}
    >
      {isFilled ? (
        <>
          <img src={preview} alt="" style={{
            position: 'absolute', inset: 0,
            width: '100%', height: '100%', objectFit: 'cover', display: 'block',
          }} />
          <span style={{
            position: 'absolute', top: 8, left: '50%', transform: 'translateX(-50%)',
            fontFamily: 'IBM Plex Mono, monospace', fontSize: 9,
            letterSpacing: '0.16em', textTransform: 'uppercase',
            color: 'rgba(255,255,255,0.92)', textShadow: '0 1px 2px rgba(0,0,0,0.45)',
            pointerEvents: 'none',
          }}>{num}</span>
        </>
      ) : (
        <div style={{
          position: 'absolute', inset: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexDirection: 'column', gap: 4,
          fontFamily: 'Spectral, serif', fontStyle: 'italic',
          fontSize: isCenter ? 12 : 22, fontWeight: 300,
          color: PAPER.faint, letterSpacing: '0.02em',
        }}>{num}</div>
      )}
    </figure>
  );
}

// — Compose screen (upload form)
function ComposeScreen({ p, onUploaded }) {
  const [previews, setPreviews] = useState({});
  const filesRef = useRef({});
  const inputRefs = useRef({});
  const [uploading, setUploading] = useState(false);

  const handleFile = useCallback(async (e, i) => {
    const file = e.target.files[0];
    if (!file) return;
    const previewUrl = URL.createObjectURL(file);
    setPreviews(prev => ({ ...prev, [i]: previewUrl }));
    filesRef.current[i] = await compress(file);
  }, []);

  const handleBloom = async () => {
    setUploading(true);
    const fd = new FormData();
    for (let i = 1; i <= 9; i++) {
      if (filesRef.current[i]) fd.append(`image_${i}`, filesRef.current[i], `petal${i}.jpg`);
    }
    try {
      const res = await fetch('/upload', { method: 'POST', body: fd });
      const data = await res.json();
      onUploaded(data.images);
    } catch {
      alert('アップロードに失敗しました。もう一度お試しください。');
      setUploading(false);
    }
  };

  const petalCount = Object.keys(previews).filter(k => Number(k) <= 8).length;

  return (
    <div className="pf-compose">
      {/* Hidden file inputs */}
      {Array.from({ length: 9 }, (_, i) => (
        <input key={i + 1} type="file" accept="image/*"
               style={{ display: 'none' }}
               ref={el => { inputRefs.current[i + 1] = el; }}
               onChange={e => handleFile(e, i + 1)} />
      ))}

      {/* LEFT — heading + center slot + CTA */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{
            fontFamily: 'IBM Plex Mono, monospace', fontSize: 10,
            letterSpacing: '0.20em', textTransform: 'uppercase', color: p.accent,
          }}>&sdot; Plate I &middot; The Composition</div>
          <h1 style={{
            margin: 0, fontFamily: 'Spectral, serif', fontWeight: 400,
            fontSize: 38, lineHeight: 1.1, letterSpacing: '-0.01em',
          }}>8つの<em style={{ fontStyle: 'italic', color: p.accent }}>世界</em>を<br />一輪の花に綴じる</h1>
          <p style={{
            margin: '4px 0 0', fontSize: 14, color: PAPER.mute,
            lineHeight: 1.65, maxWidth: 340, fontStyle: 'italic',
          }}>花弁と花芯に写真をセットして、花を咲かせよう。</p>
        </div>

        <div style={{
          paddingTop: 24, borderTop: `1px solid ${PAPER.line}`,
          display: 'flex', alignItems: 'center', gap: 20,
        }}>
          <div style={{ width: 80, height: 80, flexShrink: 0 }}>
            <UploadSlot index={8} preview={previews[9]} isCenter
                        onClick={() => inputRefs.current[9]?.click()} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span style={{ fontFamily: 'Spectral, serif', fontSize: 15, fontWeight: 500 }}>
              花芯 <em style={{ color: PAPER.faint, fontWeight: 400, marginLeft: 4 }}>— the corolla</em>
            </span>
            <span style={{ fontSize: 12, color: PAPER.mute, fontStyle: 'italic' }}>
              中央に置く一枚。任意。
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 16, paddingTop: 8 }}>
          <button className="pf-btn pf-btn-primary"
                  disabled={petalCount < 1 || uploading}
                  onClick={handleBloom}>
            {uploading ? '処理中…' : '花を咲かせる　→　Bloom'}
          </button>
          <span style={{
            fontFamily: 'IBM Plex Mono, monospace', fontSize: 10,
            letterSpacing: '0.14em', color: PAPER.faint, textTransform: 'uppercase',
          }}>↵ enter</span>
        </div>
      </section>

      {/* RIGHT — 4×2 petal grid */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
          paddingBottom: 8, borderBottom: `1px solid ${PAPER.line}`,
        }}>
          <span style={{
            fontFamily: 'IBM Plex Mono, monospace', fontSize: 10,
            letterSpacing: '0.18em', textTransform: 'uppercase', color: PAPER.mute,
          }}>Petals &middot; I &mdash; VIII</span>
          <span style={{
            fontFamily: 'Spectral, serif', fontStyle: 'italic', fontSize: 13, color: PAPER.mute,
          }}>fig. {petalCount}/8 selected</span>
        </div>
        <div className="pf-grid8" style={{
          display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12,
        }}>
          {Array.from({ length: 8 }, (_, i) => (
            <UploadSlot key={i} index={i} preview={previews[i + 1]}
                        isCenter={false}
                        onClick={() => inputRefs.current[i + 1]?.click()} />
          ))}
        </div>
        <div style={{
          fontFamily: 'IBM Plex Mono, monospace', fontSize: 10,
          letterSpacing: '0.14em', color: PAPER.faint,
          textTransform: 'uppercase', textAlign: 'right',
        }}>tap to load a photo</div>
      </section>
    </div>
  );
}

// — Bloom screen
function BloomScreen({ p, uploadedImages, embedded = false, onPrompt, onRedo }) {
  const flowerRef = useRef(null);
  const [saving, setSaving] = useState(false);

  const saveImage = async () => {
    if (!window.domtoimage || !flowerRef.current) return;
    setSaving(true);
    try {
      const blob = await window.domtoimage.toBlob(flowerRef.current, {
        bgcolor: PAPER.bg,
        width: flowerRef.current.offsetWidth,
        height: flowerRef.current.offsetHeight,
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = 'cosmos-flower.png'; a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error(e);
      alert('保存に失敗しました。');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="pf-bloom" style={{
      maxWidth: 1080, margin: '0 auto', width: '100%',
      padding: '20px 40px 40px',
      display: 'flex', flexDirection: 'column',
      minHeight: embedded ? 'auto' : 'calc(100vh - 86px)',
    }}>
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
        paddingBottom: 12,
      }}>
        <span style={{
          fontFamily: 'IBM Plex Mono, monospace', fontSize: 10,
          letterSpacing: '0.18em', textTransform: 'uppercase', color: p.accent,
        }}>&sdot; Plate II &middot; The Bloom</span>
        <span style={{
          fontFamily: 'Spectral, serif', fontStyle: 'italic', fontSize: 13, color: PAPER.mute,
        }}>fig. 09 &mdash; composite of eight plates</span>
      </div>

      <div style={{
        flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
        position: 'relative', padding: '20px 0',
      }}>
        <div className="pf-pet" ref={flowerRef}>
          <PetalFlower
            size={460} petalW={100} petalH={196}
            petalRadius="50% 50% 40% 40% / 65% 65% 35% 35%"
            petalShadow={`0 0 0 1px rgba(26,24,21,0.10), 0 4px 18px rgba(26,24,21,0.06)`}
            centerSize={56} centerBg={p.accent}
            centerShadow={`0 0 0 6px ${PAPER.bg}, 0 0 0 7px rgba(26,24,21,0.12)`}
            centerOffset={-40}
            scenes={SCENES_PAPER}
            images={uploadedImages ? uploadedImages.slice(0, 8) : []}
            centerImageUrl={uploadedImages ? uploadedImages[8] : null}
            variant="paper"
          />
        </div>
      </div>

      {!embedded && (
        <div className="pf-bloom-actions" style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          paddingTop: 16, borderTop: `1px solid ${PAPER.line}`,
        }}>
          <a href="#" className="pf-link" style={{ fontSize: 13 }}
             onClick={e => { e.preventDefault(); onRedo && onRedo(); }}>
            &larr; もう一度作る
          </a>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="pf-btn pf-btn-ghost" disabled={saving} onClick={saveImage}>
              {saving ? '保存中…' : '画像を保存'}
            </button>
            <button className="pf-btn pf-btn-ink" onClick={onPrompt}>
              プロンプト生成&nbsp;&nbsp;&rarr;&nbsp;&nbsp;Generate
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// — Prompt modal (calls /generate-prompt on open)
function PromptModal({ p, uploadedImages, onClose }) {
  const [promptText, setPromptText] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const generate = async () => {
      setLoading(true);
      try {
        const res = await fetch('/generate-prompt', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ images: uploadedImages }),
        });
        const data = await res.json();
        if (!cancelled) setPromptText(data.prompt || '');
      } catch {
        if (!cancelled) alert('プロンプトの生成に失敗しました。');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    generate();
    return () => { cancelled = true; };
  }, []);

  const copy = async () => {
    if (!promptText) return;
    await navigator.clipboard.writeText(promptText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{
      position: 'fixed', inset: 0,
      background: 'rgba(26,24,19,0.34)',
      backdropFilter: 'blur(2px)', WebkitBackdropFilter: 'blur(2px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 32, zIndex: 100,
    }} onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div style={{
        width: '100%', maxWidth: 640,
        background: PAPER.surface,
        border: `1px solid ${PAPER.line}`,
        boxShadow: `0 0 0 8px ${PAPER.bg}, 0 28px 64px rgba(26,24,21,0.22)`,
        display: 'flex', flexDirection: 'column',
      }}>
        {/* Modal header */}
        <div style={{
          padding: '18px 24px 14px',
          borderBottom: `1px solid ${PAPER.line}`,
          display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
        }}>
          <div>
            <div style={{
              fontFamily: 'IBM Plex Mono, monospace', fontSize: 9,
              letterSpacing: '0.20em', textTransform: 'uppercase', color: p.accent,
            }}>&sdot; Plate III &middot; Appendix</div>
            <div style={{
              fontFamily: 'Spectral, serif', fontSize: 22, fontStyle: 'italic',
              marginTop: 4, letterSpacing: '0.01em',
            }}>Midjourney prompt</div>
          </div>
          <button className="pf-x" onClick={onClose}>&times;</button>
        </div>

        {/* Prompt body */}
        <div style={{
          padding: '18px 24px',
          fontFamily: 'IBM Plex Mono, monospace',
          fontSize: 11.5, lineHeight: 1.8,
          color: loading ? PAPER.faint : PAPER.fg,
          whiteSpace: 'pre-wrap',
          minHeight: 120, maxHeight: '50vh', overflowY: 'auto',
          borderBottom: `1px solid ${PAPER.line}`,
          background: PAPER.bg,
          fontStyle: loading ? 'italic' : 'normal',
        }}>
          {loading ? 'AIが各花弁を分析中…' : (promptText || 'プロンプトを生成できませんでした。')}
        </div>

        {/* Footer */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '14px 24px',
        }}>
          <span style={{
            fontFamily: 'IBM Plex Mono, monospace', fontSize: 9,
            letterSpacing: '0.16em', textTransform: 'uppercase', color: PAPER.faint,
          }}>
            {loading ? 'generating…' : promptText ? `${promptText.length} characters · ready to copy` : ''}
          </span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="pf-btn pf-btn-ghost" onClick={onClose}>close</button>
            <button className="pf-btn pf-btn-primary"
                    disabled={!promptText || loading}
                    style={{ padding: '9px 18px', fontSize: 13 }}
                    onClick={copy}>
              {copied ? 'copied ✓' : 'copy to clipboard'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// — Footer
function PaperFooter() {
  return (
    <footer className="pf-footer" style={{
      maxWidth: 1080, margin: '0 auto', width: '100%',
      padding: '14px 40px 22px',
      borderTop: `1px solid ${PAPER.line}`,
      display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
      fontFamily: 'IBM Plex Mono, monospace', fontSize: 9,
      letterSpacing: '0.16em', textTransform: 'uppercase', color: PAPER.faint,
    }}>
      <span>petal &middot; cosmos worlds</span>
      <span>est. 2026 &middot; tokyo</span>
      <span>print to keep &middot; share to bloom</span>
    </footer>
  );
}

// — Root
function PetalApp() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const [screen, setScreen] = useState('upload');
  const [uploadedImages, setUploadedImages] = useState(null);
  const p = PAPER_PALETTES[t.palette] || PAPER_PALETTES.terracotta;
  const accentDim = `color-mix(in oklab, ${p.accent} 80%, #000)`;

  const handleUploaded = (images) => {
    setUploadedImages(images);
    setScreen('bloom');
  };

  const handleRedo = () => {
    setUploadedImages(null);
    setScreen('upload');
  };

  return (
    <div style={{
      minHeight: '100vh', background: PAPER.bg, color: PAPER.fg,
      display: 'flex', flexDirection: 'column',
      ['--accent']: p.accent,
      ['--accent-dim']: accentDim,
    }}>
      <PaperHeader screen={screen} setScreen={setScreen} hasUploaded={!!uploadedImages} />

      <main style={{ flex: 1, position: 'relative' }}>
        {screen === 'upload' && (
          <ComposeScreen p={p} onUploaded={handleUploaded} />
        )}
        {screen === 'bloom' && (
          <BloomScreen p={p} uploadedImages={uploadedImages}
                       onPrompt={() => setScreen('modal')}
                       onRedo={handleRedo} />
        )}
        {screen === 'modal' && (
          <>
            <BloomScreen p={p} uploadedImages={uploadedImages} embedded />
            <PromptModal p={p} uploadedImages={uploadedImages}
                         onClose={() => setScreen('bloom')} />
          </>
        )}
      </main>

      <PaperFooter />

      <TweaksPanel title="Tweaks">
        <TweakSection label="Palette" />
        <TweakColor
          label="Accent"
          value={p.accent}
          options={Object.values(PAPER_PALETTES).map(x => x.accent)}
          onChange={v => {
            const key = Object.keys(PAPER_PALETTES).find(k => PAPER_PALETTES[k].accent === v) || 'terracotta';
            setTweak('palette', key);
          }}
        />
      </TweaksPanel>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<PetalApp />);
