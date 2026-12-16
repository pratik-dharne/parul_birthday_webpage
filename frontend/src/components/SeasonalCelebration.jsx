import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

const getSeason = () => {
  // Optional preview override for reviewing seasonal designs before their dates.
  // Normal visitors continue to see the season selected by the calendar date.
  const preview = new URLSearchParams(window.location.search).get("seasonal-preview");
  const previewSeasons = [
    "christmas-season",
    "christmas-day",
    "winter",
    "new-year-eve",
    "new-year-day",
  ];
  if (previewSeasons.includes(preview)) return preview;

  const now = new Date();
  const month = now.getMonth();
  const day = now.getDate();
  if (month === 11 && day <= 24) return "christmas-season";
  if (month === 11 && day === 25) return "christmas-day";
  if (month === 11 && day <= 30) return "winter";
  if (month === 11 && day === 31) return "new-year-eve";
  if (month === 0 && day === 1) return "new-year-day";
  return "none";
};

const SNOWFLAKES = Array.from({ length: 28 }, (_, i) => ({
  left: `${(i * 37) % 100}%`, delay: `${(i % 14) * -0.9}s`,
  duration: `${9 + (i % 8)}s`, size: `${8 + (i % 4) * 3}px`,
}));

function ChristmasLights() {
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[40] flex h-7 justify-around overflow-hidden" aria-hidden="true">
      <style>{`@keyframes seasonal-light-glow { 0%,100% { opacity:.65; filter:brightness(.9); } 50% { opacity:1; filter:brightness(1.35); } }`}</style>
      {Array.from({ length: 18 }, (_, i) => (
        <span key={i} className="relative mt-0.5 h-5 w-3 rounded-b-full shadow-[0_0_12px_currentColor]" style={{ color: ["#E86A92", "#6DAD7C", "#F4C96B", "#A78BCE"][i % 4], backgroundColor: "currentColor", animation: `seasonal-light-glow ${1.1 + (i % 4) * 0.35}s ease-in-out ${i * 0.12}s infinite` }} />
      ))}
    </div>
  );
}

function Snowfall() {
  return (
    <div className="pointer-events-none fixed inset-0 z-[5] overflow-hidden" aria-hidden="true">
      <style>{`@keyframes seasonal-snow-fall { 0% { transform:translate3d(0,-8vh,0) rotate(0deg); opacity:0; } 12% { opacity:.75; } 100% { transform:translate3d(35px,108vh,0) rotate(260deg); opacity:.12; } }`}</style>
      {SNOWFLAKES.map((flake, i) => (
        <span key={i} className="absolute top-0 text-[#A9C8D8]" style={{ left:flake.left, fontSize:flake.size, animation:`seasonal-snow-fall ${flake.duration} linear ${flake.delay} infinite` }}>❄</span>
      ))}
    </div>
  );
}


function SantaSleighFlight() {
  return (
    <div className="pointer-events-none fixed inset-0 z-[45] overflow-hidden" aria-hidden="true">
      <style>{`
        @keyframes santa-sleigh-flight-path {
          0%, 4% { transform: translate3d(-38vw, 24vh, 0); opacity: 0; }
          9% { opacity: 1; }
          18% { transform: translate3d(8vw, 10vh, 0); opacity: 1; }
          27% { transform: translate3d(30vw, 25vh, 0); opacity: 1; }
          34% { transform: translate3d(40vw, 22vh, 0); opacity: 1; }
          38% { transform: translate3d(45vw, 16vh, 0); opacity: 1; }
          42% { transform: translate3d(51vw, 13vh, 0); opacity: 1; }
          46% { transform: translate3d(57vw, 16vh, 0); opacity: 1; }
          50% { transform: translate3d(60vw, 22vh, 0); opacity: 1; }
          54% { transform: translate3d(57vw, 28vh, 0); opacity: 1; }
          58% { transform: translate3d(51vw, 31vh, 0); opacity: 1; }
          62% { transform: translate3d(45vw, 28vh, 0); opacity: 1; }
          66% { transform: translate3d(42vw, 22vh, 0); opacity: 1; }
          70% { transform: translate3d(51vw, 13vh, 0); opacity: 1; }
          80% { transform: translate3d(80vw, 13vh, 0); opacity: 1; }
          90% { transform: translate3d(112vw, 5vh, 0); opacity: 1; }
          94%, 100% { transform: translate3d(112vw, 5vh, 0); opacity: 0; }
        }
        @keyframes santa-sleigh-bob {
          0%, 100% { translate: 0 0; }
          50% { translate: 0 -7px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .santa-sleigh-flight { animation: none !important; display: none !important; }
        }
      `}</style>
      <div
        className="santa-sleigh-flight absolute left-0 top-0 flex items-center whitespace-nowrap drop-shadow-[0_5px_10px_rgba(70,35,55,0.25)]"
        style={{ animation: "santa-sleigh-flight-path 15s linear 1.5s infinite" }}
      >
        <div className="flex items-center gap-1 text-[2.35rem] sm:text-[3.6rem]" style={{ animation: "santa-sleigh-bob 1.5s ease-in-out infinite" }}>
          <span className="text-[#6B3C28]">🦌</span>
          <span className="text-[#6B3C28] -ml-3">🦌</span>
          <span className="text-[#6B3C28] -ml-3">🦌</span>
          <span className="-ml-1">🛷</span>
          <span className="-ml-3">🎅</span>
        </div>
        <span className="ml-2 text-xl text-[#F7D98B] sm:text-2xl">✦ · ✧ · ✦</span>
      </div>
    </div>
  );
}

function Fireworks({ fixed = false }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d", { alpha: true });
    if (!canvas || !context) return undefined;

    let animationFrame = null;
    let frameTimer = null;
    let width = 0;
    let height = 0;
    let lastLaunch = 0;
    let isDisposed = false;
    const FRAME_INTERVAL = 1000 / 30;
    const rockets = [];
    const particles = [];
    const flashes = [];
    const colors = ["#FFE08A", "#FF75B5", "#62D8FF", "#B69BFF", "#FFFFFF", "#72F2D2", "#FF9B6B"];

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      // A smaller backing store keeps the animation crisp without rendering
      // twice as many pixels on high-DPI screens.
      const ratio = Math.min(window.devicePixelRatio || 1, 1.25);
      width = bounds.width;
      height = bounds.height;
      canvas.width = Math.max(1, Math.round(width * ratio));
      canvas.height = Math.max(1, Math.round(height * ratio));
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const launchRocket = () => {
      const x = width * (0.12 + Math.random() * 0.76);
      const targetY = height * (0.16 + Math.random() * 0.34);
      rockets.push({
        x,
        y: height + 8,
        targetY,
        speed: 5.2 + Math.random() * 2.2,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    };

    const explode = (rocket) => {
      // Fewer sparks retain the burst shape while reducing per-frame work.
      const count = 48 + Math.floor(Math.random() * 17);
      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.08;
        const speed = 1.3 + Math.random() * 4.2;
        particles.push({
          x: rocket.x,
          y: rocket.y,
          previousX: rocket.x,
          previousY: rocket.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 55 + Math.random() * 25,
          maxLife: 80,
          radius: 1 + Math.random() * 1.4,
          color: Math.random() < 0.16 ? "#FFFFFF" : rocket.color,
        });
      }
      flashes.push({ x: rocket.x, y: rocket.y, radius: 3, alpha: 0.85, color: rocket.color });
    };

    const draw = (time) => {
      if (isDisposed || document.hidden) return;

      context.clearRect(0, 0, width, height);
      context.globalCompositeOperation = "lighter";

      if (time - lastLaunch > 1150 + Math.random() * 750) {
        launchRocket();
        if (Math.random() > 0.86) launchRocket();
        lastLaunch = time;
      }

      // Rocket trails are the only continuously glowing strokes.
      context.shadowBlur = 8;
      for (let i = rockets.length - 1; i >= 0; i -= 1) {
        const rocket = rockets[i];
        rocket.y -= rocket.speed;
        rocket.x += Math.sin(time / 260 + i) * 0.35;

        context.beginPath();
        context.moveTo(rocket.x, rocket.y + 18);
        context.lineTo(rocket.x, rocket.y);
        context.strokeStyle = rocket.color;
        context.shadowColor = rocket.color;
        context.lineWidth = 2;
        context.stroke();

        context.beginPath();
        context.arc(rocket.x, rocket.y, 2.5, 0, Math.PI * 2);
        context.fillStyle = "#FFFFFF";
        context.fill();

        if (rocket.y <= rocket.targetY) {
          explode(rocket);
          rockets.splice(i, 1);
        }
      }

      // Spark trails use additive blending instead of an expensive shadow
      // blur on every individual particle.
      context.shadowBlur = 0;
      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const particle = particles[i];
        particle.previousX = particle.x;
        particle.previousY = particle.y;
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.vy += 0.035;
        particle.vx *= 0.992;
        particle.vy *= 0.992;
        particle.life -= 1;

        context.beginPath();
        context.moveTo(particle.previousX, particle.previousY);
        context.lineTo(particle.x, particle.y);
        context.strokeStyle = particle.color;
        context.globalAlpha = Math.max(0, particle.life / particle.maxLife);
        context.lineWidth = particle.radius;
        context.stroke();

        if (particle.life <= 0) particles.splice(i, 1);
      }

      context.shadowBlur = 12;
      for (let i = flashes.length - 1; i >= 0; i -= 1) {
        const flash = flashes[i];
        context.beginPath();
        context.arc(flash.x, flash.y, flash.radius, 0, Math.PI * 2);
        context.strokeStyle = flash.color;
        context.shadowColor = flash.color;
        context.globalAlpha = flash.alpha;
        context.lineWidth = 3;
        context.stroke();
        flash.radius += 3;
        flash.alpha -= 0.07;
        if (flash.alpha <= 0) flashes.splice(i, 1);
      }

      context.globalAlpha = 1;
      context.globalCompositeOperation = "source-over";
      context.shadowBlur = 0;
      // Schedule the next paint at ~30 FPS rather than drawing on every
      // display refresh. This also avoids unnecessary work on 60/120 Hz screens.
      frameTimer = window.setTimeout(() => {
        animationFrame = window.requestAnimationFrame(draw);
      }, FRAME_INTERVAL);
    };

    const start = () => {
      if (isDisposed || document.hidden || frameTimer !== null || animationFrame !== null) return;
      frameTimer = window.setTimeout(() => {
        frameTimer = null;
        animationFrame = window.requestAnimationFrame((time) => {
          animationFrame = null;
          draw(time);
        });
      }, 0);
    };

    const handleVisibility = () => {
      if (document.hidden) {
        if (frameTimer !== null) window.clearTimeout(frameTimer);
        if (animationFrame !== null) window.cancelAnimationFrame(animationFrame);
        frameTimer = null;
        animationFrame = null;
      } else {
        lastLaunch = 0;
        start();
      }
    };

    resize();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", handleVisibility);
    start();

    return () => {
      isDisposed = true;
      if (frameTimer !== null) window.clearTimeout(frameTimer);
      if (animationFrame !== null) window.cancelAnimationFrame(animationFrame);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={fixed ? "pointer-events-none fixed inset-0 z-[6] h-full w-full" : "pointer-events-none absolute inset-0 z-[1] h-full w-full"}
    />
  );
}

function getTimeRemaining() {
  const now = new Date();
  const total = Math.max(0, new Date(now.getFullYear() + 1, 0, 1) - now);
  return { hours:Math.floor((total % 86400000) / 3600000), minutes:Math.floor((total % 3600000) / 60000), seconds:Math.floor((total % 60000) / 1000) };
}

function NewYearCard({ isEve }) {
  const [remaining, setRemaining] = useState(getTimeRemaining);
  useEffect(() => {
    if (!isEve) return undefined;
    const timer = setInterval(() => setRemaining(getTimeRemaining()), 1000);
    return () => clearInterval(timer);
  }, [isEve]);

  return (
    <section data-testid={isEve ? "seasonal-new-year-countdown" : "seasonal-new-year-card"} className="relative overflow-hidden bg-gradient-to-br from-[#241B3D] via-[#3A2854] to-[#6B3C68] px-6 py-20 text-white sm:py-24">
      <Fireworks />
      <div className="pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" style={{ background:"radial-gradient(circle at 50% 15%, rgba(255,215,150,0.45), transparent 55%)" }} />
      <motion.div initial={{ opacity:0, y:24 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }} transition={{ duration:0.8 }} className="relative z-10 mx-auto max-w-3xl text-center">
        <Sparkles className="mx-auto mb-5 text-[#F7D98B]" size={28} />
        {isEve ? <>
          <p className="text-xs font-medium uppercase tracking-[0.3em] text-[#F7D98B]">A fresh chapter is almost here</p>
          <h2 className="mt-4 font-display text-3xl sm:text-5xl">Counting down to a brighter year ✨</h2>
          <div className="mt-8 flex justify-center gap-3 sm:gap-5">{[[remaining.hours,"Hours"],[remaining.minutes,"Minutes"],[remaining.seconds,"Seconds"]].map(([value,label]) => <div key={label} className="min-w-[76px] rounded-2xl border border-white/20 bg-white/10 px-4 py-4 backdrop-blur sm:min-w-[100px]"><div className="font-display text-3xl tabular-nums sm:text-4xl">{String(value).padStart(2,"0")}</div><div className="mt-1 text-[10px] uppercase tracking-[0.2em] text-white/70">{label}</div></div>)}</div>
          <p className="mt-7 text-sm text-white/80">May the year ahead bring you beautiful surprises. ❤️</p>
        </> : <>
          <p className="text-xs font-medium uppercase tracking-[0.3em] text-[#F7D98B]">A new chapter begins</p>
          <h2 className="mt-4 font-display text-3xl sm:text-5xl">Happy New Year, Parul! 🥂</h2>
          <p className="mx-auto mt-6 max-w-xl text-sm leading-relaxed text-white/85 sm:text-base">I hope this year brings you closer to every dream you’re working towards. May you find strength on difficult days, happiness in little moments, and success in everything you do. Never stop believing in yourself. ❤️</p>
          <p className="mt-6 font-display text-xl italic text-[#F7D98B]">Keep shining. Your best chapters are still ahead. ✨</p>
        </>}
      </motion.div>
    </section>
  );
}

export default function SeasonalCelebration({ unlocked }) {
  const season = getSeason();
  const showSnow = ["christmas-season","christmas-day","winter"].includes(season);
  const showLights = ["christmas-season","christmas-day"].includes(season);
  if (season === "none") return null;
  return <>
    {showLights && <ChristmasLights />}
    {showSnow && <Snowfall />}
    {season === "christmas-day" && <SantaSleighFlight />}
    {season === "new-year-eve" && unlocked && <NewYearCard isEve />}
    {season === "new-year-day" && unlocked && <Fireworks fixed />}
  </>;
}
