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

function Fireworks({ fixed = false }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return undefined;

    let animationFrame;
    let width = 0;
    let height = 0;
    let lastLaunch = 0;
    const rockets = [];
    const particles = [];
    const flashes = [];
    const colors = ["#FFD166", "#FF6B9A", "#8BE9FD", "#C9A7FF", "#FFFFFF", "#A8E6CF"];

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = bounds.width;
      height = bounds.height;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const launchRocket = () => {
      const x = width * (0.12 + Math.random() * 0.76);
      const targetY = height * (0.16 + Math.random() * 0.34);
      rockets.push({
        x,
        y: height + 8,
        previousY: height + 8,
        targetY,
        speed: 5.2 + Math.random() * 2.2,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    };

    const explode = (rocket) => {
      const count = 85 + Math.floor(Math.random() * 45);
      const color = rocket.color;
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
          life: 65 + Math.random() * 35,
          maxLife: 100,
          radius: 1 + Math.random() * 1.5,
          color: Math.random() < 0.16 ? "#FFFFFF" : color,
        });
      }
      flashes.push({ x: rocket.x, y: rocket.y, radius: 3, alpha: 0.9, color });
    };

    const draw = (time) => {
      context.clearRect(0, 0, width, height);
      context.globalCompositeOperation = "lighter";

      if (time - lastLaunch > 700 + Math.random() * 650) {
        launchRocket();
        if (Math.random() > 0.68) launchRocket();
        lastLaunch = time;
      }

      for (let i = rockets.length - 1; i >= 0; i -= 1) {
        const rocket = rockets[i];
        rocket.previousY = rocket.y;
        rocket.y -= rocket.speed;
        rocket.x += Math.sin(time / 260 + i) * 0.35;

        context.beginPath();
        context.moveTo(rocket.x, rocket.y + 18);
        context.lineTo(rocket.x, rocket.y);
        context.strokeStyle = rocket.color;
        context.lineWidth = 2;
        context.shadowBlur = 14;
        context.shadowColor = rocket.color;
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

        const alpha = Math.max(0, particle.life / particle.maxLife);
        context.beginPath();
        context.moveTo(particle.previousX, particle.previousY);
        context.lineTo(particle.x, particle.y);
        context.strokeStyle = particle.color;
        context.globalAlpha = alpha;
        context.lineWidth = particle.radius;
        context.shadowBlur = 10;
        context.shadowColor = particle.color;
        context.stroke();

        if (particle.life <= 0) particles.splice(i, 1);
      }

      for (let i = flashes.length - 1; i >= 0; i -= 1) {
        const flash = flashes[i];
        context.beginPath();
        context.arc(flash.x, flash.y, flash.radius, 0, Math.PI * 2);
        context.strokeStyle = flash.color;
        context.globalAlpha = flash.alpha;
        context.lineWidth = 3;
        context.shadowBlur = 24;
        context.shadowColor = flash.color;
        context.stroke();
        flash.radius += 3;
        flash.alpha -= 0.07;
        if (flash.alpha <= 0) flashes.splice(i, 1);
      }

      context.globalAlpha = 1;
      context.globalCompositeOperation = "source-over";
      context.shadowBlur = 0;
      animationFrame = window.requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener("resize", resize);
    animationFrame = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(animationFrame);
      window.removeEventListener("resize", resize);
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
    {season === "new-year-eve" && unlocked && <NewYearCard isEve />}
    {season === "new-year-day" && unlocked && <Fireworks fixed />}
  </>;
}
