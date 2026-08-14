import { useEffect, useRef, useState } from 'react';
import { Heart, Sparkles } from 'lucide-react';

type Props = {
  onYes: () => void;
};

type Mote = {
  x: number;
  y: number;
  r: number;
  baseA: number;
  tw: number;
  sp: number;
  vy: number;
  vx: number;
};

function LightDust() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let motes: Mote[] = [];
    let raf = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = window.innerWidth + 'px';
      canvas.style.height = window.innerHeight + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round((window.innerWidth * window.innerHeight) / 11000);
      motes = Array.from({ length: count }, () => ({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        r: Math.random() * 2.4 + 0.6,
        baseA: Math.random() * 0.35 + 0.15,
        tw: Math.random() * Math.PI * 2,
        sp: Math.random() * 0.02 + 0.005,
        vy: -(Math.random() * 0.25 + 0.05),
        vx: (Math.random() - 0.5) * 0.18,
      }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (const m of motes) {
        m.tw += m.sp;
        m.y += m.vy;
        m.x += m.vx;
        if (m.y < -10) {
          m.y = window.innerHeight + 10;
          m.x = Math.random() * window.innerWidth;
        }
        if (m.x < -10) m.x = window.innerWidth + 10;
        if (m.x > window.innerWidth + 10) m.x = -10;
        const a = m.baseA + Math.sin(m.tw) * 0.18;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,224,160,${Math.max(0, a)})`;
        ctx.shadowBlur = 8;
        ctx.shadowColor = 'rgba(255,210,130,0.7)';
        ctx.fill();
      }
      ctx.shadowBlur = 0;
      if (!reduce) raf = requestAnimationFrame(draw);
    };

    resize();
    draw();
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />;
}

function DriftHeart({ index }: { index: number }) {
  const left = Math.random() * 100;
  const duration = Math.random() * 6 + 8;
  const delay = Math.random() * 10;
  const size = Math.random() * 14 + 8;
  const tone = index % 3;
  const cls =
    tone === 0
      ? 'absolute text-amber-300 fill-amber-300'
      : tone === 1
      ? 'absolute text-rose-400 fill-rose-400'
      : 'absolute text-white fill-white';
  return (
    <Heart
      className={cls}
      style={{
        left: `${left}%`,
        bottom: '-40px',
        width: size,
        height: size,
        opacity: 0,
        animation: `driftUp ${duration}s linear ${delay}s infinite`,
      }}
    />
  );
}

export default function InviteScreen({ onYes }: Props) {
  const [noVisible, setNoVisible] = useState(true);
  const [noPos, setNoPos] = useState({ x: 0, y: 0 });
  const [dodges, setDodges] = useState(0);
  const hearts = useRef(Array.from({ length: 14 }, (_, i) => i)).current;

  const dodgeLabels = ['No', 'Are you sure?', 'Think again…', 'Really?', 'Pretty please 🥺', "Can't catch me!"];

  const handleNo = () => {
    setNoVisible(false);
    setDodges((d) => d + 1);
    setNoPos({ x: (Math.random() - 0.5) * 460, y: (Math.random() - 0.5) * 320 });
    setTimeout(() => setNoVisible(true), 550);
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#f7c9a0] text-center">
      <style>{`
        @keyframes driftUp {
          0% { transform: translateY(0) rotate(0deg); opacity: 0; }
          12% { opacity: 0.75; }
          88% { opacity: 0.75; }
          100% { transform: translateY(-108vh) rotate(200deg); opacity: 0; }
        }
        @keyframes sunGlow {
          0%, 100% { filter: drop-shadow(0 0 60px rgba(255,196,110,0.75)); transform: scale(1); }
          50% { filter: drop-shadow(0 0 92px rgba(255,210,130,0.95)); transform: scale(1.03); }
        }
        @keyframes rayspin { to { transform: rotate(360deg); } }
        @keyframes cloudDrift {
          from { transform: translateX(-12vw); }
          to { transform: translateX(112vw); }
        }
        @keyframes titleRise {
          from { opacity: 0; transform: translateY(22px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes softPulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.06); }
        }
        .inv-rise { opacity: 0; animation: titleRise 1s cubic-bezier(.2,.8,.2,1) forwards; }
      `}</style>

      {/* Golden-hour sky (midday → sunset) */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg,' +
            '#9ec7ef 0%,' +
            '#c9d9ec 18%,' +
            '#f4d3ad 42%,' +
            '#f7b58c 62%,' +
            '#f2917f 80%,' +
            '#ec6f89 100%)',
        }}
      />

      {/* Warm sun halo behind everything */}
      <div
        className="pointer-events-none absolute right-[-12%] top-[-16%] h-[720px] w-[720px] rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(255,214,140,0.55) 0%, rgba(255,190,120,0.18) 38%, transparent 66%)' }}
      />

      <LightDust />

      {/* The sun */}
      <div className="absolute right-[9%] top-[11%] sm:right-[13%]">
        <div
          className="absolute left-1/2 top-1/2 h-[360px] w-[360px] -translate-x-1/2 -translate-y-1/2 opacity-40"
          style={{
            background:
              'repeating-conic-gradient(rgba(255,225,170,0.5) 0deg 6deg, transparent 6deg 16deg)',
            maskImage: 'radial-gradient(circle, black 20%, transparent 62%)',
            WebkitMaskImage: 'radial-gradient(circle, black 20%, transparent 62%)',
            animation: 'rayspin 90s linear infinite',
          }}
        />
        <div
          className="h-24 w-24 rounded-full sm:h-28 sm:w-28"
          style={{
            background: 'radial-gradient(circle at 42% 40%, #fff7e6 0%, #ffdd94 45%, #ffbe6e 100%)',
            animation: 'sunGlow 5s ease-in-out infinite',
          }}
        />
      </div>

      {/* Soft clouds */}
      <div
        className="pointer-events-none absolute top-[14%] left-0 h-16 w-52 rounded-full bg-white/45 blur-2xl"
        style={{ animation: 'cloudDrift 55s linear infinite' }}
      />
      <div
        className="pointer-events-none absolute top-[52%] left-0 h-14 w-64 rounded-full bg-white/30 blur-2xl"
        style={{ animation: 'cloudDrift 80s linear 8s infinite' }}
      />

      {/* Drifting hearts */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {hearts.map((i) => (
          <DriftHeart key={i} index={i} />
        ))}
      </div>

      {/* Content */}
      <div className="relative z-10 flex min-h-screen flex-col items-center justify-center px-6 py-16">
        <div className="mb-7 inv-rise" style={{ animationDelay: '0.15s' }}>
          <div
            className="relative inline-flex items-center justify-center"
            style={{ animation: 'softPulse 3s ease-in-out infinite' }}
          >
            <Heart className="h-16 w-16 text-rose-500 fill-rose-500 drop-shadow-[0_4px_16px_rgba(190,40,70,0.4)]" strokeWidth={1.2} />
            <Sparkles className="absolute -right-3 -top-2 h-6 w-6 text-amber-200 fill-amber-200" />
          </div>
        </div>

        <p
          className="inv-rise mb-4 text-sm font-semibold uppercase tracking-[0.42em] text-rose-700"
          style={{ animationDelay: '0.3s' }}
        >
          Dearest Asmae
        </p>

        <h1
          className="inv-rise font-serif text-4xl font-semibold leading-tight text-[#4a172c] sm:text-6xl"
          style={{ animationDelay: '0.45s', textWrap: 'balance', textShadow: '0 2px 24px rgba(255,235,205,0.6)' }}
        >
          Will you spend a golden
          <br className="hidden sm:block" /> afternoon{' '}
          <span className="italic text-rose-700">with me?</span>
        </h1>

        <div
          className="inv-rise mx-auto my-7 h-px w-24 bg-gradient-to-r from-transparent via-rose-500/70 to-transparent"
          style={{ animationDelay: '0.6s' }}
        />

        <p
          className="inv-rise max-w-md text-base leading-relaxed text-[#5b2436] sm:text-lg"
          style={{ animationDelay: '0.72s' }}
        >
          You are my favorite person in the whole world,
          <br className="hidden sm:block" /> and I&apos;d love to watch the sun go down beside you.
        </p>
        <p className="inv-rise mt-3 text-base italic text-rose-700" style={{ animationDelay: '0.85s' }}>
          So… what do you say?
        </p>
        <p
          className="inv-rise mt-6 font-serif text-lg italic text-[#5b2436]"
          style={{ animationDelay: '0.95s' }}
        >
          — always yours, your Nerdy 💛
        </p>

        <div
          className="inv-rise relative mt-11 flex h-24 items-center justify-center gap-6"
          style={{ animationDelay: '1s' }}
        >
          <button
            onClick={onYes}
            className="relative z-20 rounded-full bg-gradient-to-r from-rose-500 via-orange-400 to-amber-400 px-14 py-5 text-xl font-bold text-white shadow-[0_12px_40px_rgba(230,90,110,0.5)] transition-all duration-300 hover:scale-110 hover:shadow-[0_16px_54px_rgba(230,90,110,0.7)] active:scale-95 sm:text-2xl"
            style={{ transform: `scale(${Math.min(1 + dodges * 0.05, 1.35)})` }}
          >
            Yes, I will ☀️
          </button>

          <button
            onMouseEnter={handleNo}
            onTouchStart={handleNo}
            onClick={handleNo}
            style={{
              transform: `translate(${noPos.x}px, ${noPos.y}px)`,
              opacity: noVisible ? 1 : 0,
              transition: 'transform 0.25s ease-out, opacity 0.2s ease',
            }}
            className="relative z-10 rounded-full border border-white/60 bg-white/25 px-9 py-5 text-lg font-semibold text-[#5b2436] backdrop-blur-sm hover:bg-white/40"
          >
            {dodgeLabels[Math.min(dodges, dodgeLabels.length - 1)]}
          </button>
        </div>
      </div>

      {/* warm ground glow */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3"
        style={{ background: 'linear-gradient(180deg, transparent, rgba(236,111,137,0.35))' }}
      />
    </div>
  );
}
