import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Gift, Snowflake, Sparkles } from "lucide-react";
import confetti from "canvas-confetti";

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

function Fireworks() {
  useEffect(() => {
    const colors = ["#F7D98B", "#F4C2D7", "#FFFFFF", "#A8D8B9"];
    const first = confetti({ particleCount: 90, spread: 100, startVelocity: 42, origin: { x: 0.5, y: 0.55 }, colors, ticks: 180 });
    const timers = [450, 950, 1500].map((delay, i) => setTimeout(() => confetti({ particleCount: 55, spread: 75, startVelocity: 36, origin: { x: i % 2 ? 0.78 : 0.22, y: 0.48 }, colors, ticks: 150 }), delay));
    return () => { timers.forEach(clearTimeout); if (first?.reset) first.reset(); };
  }, []);
  return null;
}

function ChristmasCard() {
  return (
    <section data-testid="seasonal-christmas-card" className="relative overflow-hidden bg-gradient-to-br from-[#F5FAF6] via-[#FFFDF9] to-[#FCEEF2] px-6 py-20 sm:py-24">
      <div className="relative z-10 mx-auto max-w-3xl rounded-[2rem] border border-[#D7E8DA] bg-white/75 px-7 py-12 text-center shadow-[0_18px_55px_rgba(48,95,67,0.10)] backdrop-blur-sm sm:px-14">
        <div className="mb-5 flex items-center justify-center gap-3 text-[#477A59]"><Gift size={20} /><span className="text-xs font-semibold uppercase tracking-[0.28em]">A little Christmas wish</span><Snowflake size={20} /></div>
        <h2 className="font-display text-3xl text-[#315C43] sm:text-4xl">Merry Christmas, Parul! 🎄</h2>
        <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-[#52685A] sm:text-base">May this Christmas bring you peace, happiness, warmth, and countless reasons to smile. I hope all the little things you’ve been wishing for find their way to you. ✨❤️</p>
      </div>
    </section>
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
      {!isEve && <Fireworks />}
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
    {season === "christmas-day" && <ChristmasCard />}
    {season === "new-year-eve" && <NewYearCard isEve />}
    {season === "new-year-day" && unlocked && <NewYearCard isEve={false} />}
  </>;
}
