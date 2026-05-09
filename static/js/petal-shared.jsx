// petal-shared.jsx
// Shared placeholder data + petal flower geometry.
// PetalScene accepts an optional imageUrl — when provided, shows the real photo.
// PetalFlower accepts images[] (petal URLs 0-7) and centerImageUrl for the center.

const SCENES_PAPER = [
  { c1: '#d8b888', c2: '#8a5828', c3: '#e8d4a8', label: 'I' },
  { c1: '#9aa888', c2: '#4a5838', c3: '#c8d4b0', label: 'II' },
  { c1: '#b8a8c8', c2: '#5a4868', c3: '#d4c8e0', label: 'III' },
  { c1: '#c89878', c2: '#6a3818', c3: '#e0b888', label: 'IV' },
  { c1: '#88a4b8', c2: '#284868', c3: '#b0c8d8', label: 'V' },
  { c1: '#c4b888', c2: '#685828', c3: '#d8c898', label: 'VI' },
  { c1: '#b88898', c2: '#582838', c3: '#d8a8b8', label: 'VII' },
  { c1: '#a8b8a8', c2: '#384838', c3: '#c8d4c0', label: 'VIII' },
];

const MASK_PAPER = 'radial-gradient(ellipse 78% 82% at 50% 50%, black 0%, black 50%, rgba(0,0,0,0.7) 70%, transparent 100%)';
const MASK_DEFAULT = 'radial-gradient(ellipse 75% 80% at 50% 50%, black 0%, black 42%, rgba(0,0,0,0.65) 65%, transparent 100%)';

function PetalScene({ scene, variant, imageUrl }) {
  if (imageUrl) {
    const mask = variant === 'paper' ? MASK_PAPER : MASK_DEFAULT;
    return (
      <img
        src={imageUrl}
        alt=""
        style={{
          position: 'absolute', inset: 0,
          width: '100%', height: '100%',
          objectFit: 'cover',
          transform: 'scale(1.08)',
          filter: 'brightness(0.92) saturate(1.15)',
          display: 'block',
          maskImage: mask,
          WebkitMaskImage: mask,
        }}
      />
    );
  }
  const bg = `
    radial-gradient(ellipse at 30% 30%, ${scene.c1} 0%, transparent 55%),
    radial-gradient(ellipse at 75% 80%, ${scene.c3} 0%, transparent 60%),
    linear-gradient(160deg, ${scene.c1} 0%, ${scene.c2} 100%)
  `;
  const mask = variant === 'paper' ? MASK_PAPER : MASK_DEFAULT;
  return (
    <div style={{
      position: 'absolute', inset: 0, background: bg,
      maskImage: mask,
      WebkitMaskImage: mask,
    }} />
  );
}

function PetalFlower({
  size = 380,
  petalW = 84,
  petalH = 168,
  petalRadius = '50% 50% 45% 45% / 65% 65% 35% 35%',
  petalShadow = '0 0 0 1px rgba(0,0,0,0.06)',
  centerSize = 44,
  centerBg = '#1d1b18',
  centerShadow = '0 0 0 1px rgba(0,0,0,0.08)',
  centerOffset = -10,
  scenes = SCENES_PAPER,
  images = [],
  centerImageUrl = null,
  variant = 'light',
  rotateRoot = 0,
}) {
  const radius = size / 2 - petalH / 2 + petalH * 0.03;
  return (
    <div style={{
      position: 'relative', width: size, height: size,
      transform: `rotate(${rotateRoot}deg)`,
    }}>
      {Array.from({ length: 8 }, (_, i) => {
        const angle = i * 45;
        return (
          <div key={i} style={{
            position: 'absolute',
            width: petalW, height: petalH,
            left: '50%', top: '50%',
            marginLeft: -petalW / 2, marginTop: -petalH / 2,
            transformOrigin: '50% 100%',
            transform: `translateY(-${radius}px) rotate(${angle}deg)`,
            borderRadius: petalRadius,
            overflow: 'hidden',
            boxShadow: petalShadow,
          }}>
            <PetalScene scene={scenes[i]} variant={variant} imageUrl={images[i] || null} />
          </div>
        );
      })}
      <div style={{
        position: 'absolute',
        left: '50%', top: '50%',
        width: centerSize, height: centerSize,
        marginLeft: -centerSize / 2, marginTop: -centerSize / 2 + centerOffset,
        borderRadius: '50%',
        background: centerImageUrl ? 'transparent' : centerBg,
        overflow: centerImageUrl ? 'hidden' : 'visible',
        boxShadow: centerShadow,
        zIndex: 5,
      }}>
        {centerImageUrl && (
          <img src={centerImageUrl} alt="" style={{
            width: '100%', height: '100%',
            objectFit: 'cover', display: 'block',
            filter: 'brightness(0.9) saturate(1.2)',
          }} />
        )}
      </div>
    </div>
  );
}

Object.assign(window, { SCENES_PAPER, PetalScene, PetalFlower });
