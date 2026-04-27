import { useEffect, useRef, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView, useScroll, useTransform } from 'framer-motion';

/* ─── Particle Canvas ─── */
function ParticleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let animId: number;
    type Particle = { x: number; y: number; vx: number; vy: number; size: number; opacity: number; color: string; char?: string };
    const particles: Particle[] = [];
    const colors = ['rgba(212,168,83,', 'rgba(240,215,140,', 'rgba(196,30,36,', 'rgba(91,140,90,', 'rgba(160,152,136,'];
    const chars = ['墨', '诗', '画', '韵', '风', '雅', '颂', '书', '礼', '乐'];
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    window.addEventListener('resize', resize);
    for (let i = 0; i < 60; i++) {
      const hasChar = Math.random() < 0.1;
      particles.push({
        x: Math.random() * canvas.width, y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.3, vy: -Math.random() * 0.4 - 0.1,
        size: hasChar ? 14 + Math.random() * 6 : 1 + Math.random() * 2.5,
        opacity: Math.random() * 0.4 + 0.1,
        color: colors[Math.floor(Math.random() * colors.length)],
        char: hasChar ? chars[Math.floor(Math.random() * chars.length)] : undefined,
      });
    }
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.x += p.vx; p.y += p.vy;
        if (p.y < -20) { p.y = canvas.height + 20; p.x = Math.random() * canvas.width; }
        if (p.x < -20) p.x = canvas.width + 20;
        if (p.x > canvas.width + 20) p.x = -20;
        ctx.globalAlpha = p.opacity * (0.5 + 0.5 * Math.sin(Date.now() / 2000 + p.x));
        if (p.char) {
          ctx.font = `${p.size}px "Noto Serif SC", serif`;
          ctx.fillStyle = p.color + p.opacity + ')';
          ctx.fillText(p.char, p.x, p.y);
        } else {
          ctx.fillStyle = p.color + p.opacity + ')';
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      });
      ctx.globalAlpha = 1;
      animId = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(animId); window.removeEventListener('resize', resize); };
  }, []);
  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" style={{ opacity: 0.6 }} />;
}

/* ─── Ink Mountains ─── */
function InkMountains() {
  return (
    <div className="absolute bottom-0 left-0 right-0 pointer-events-none" style={{ height: '35%' }}>
      <svg viewBox="0 0 1440 400" className="w-full h-full" preserveAspectRatio="none">
        <defs>
          <linearGradient id="mg1" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#1a1a25" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#0a0a0f" stopOpacity="0.9" />
          </linearGradient>
          <linearGradient id="mg2" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#111118" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#0a0a0f" stopOpacity="0.95" />
          </linearGradient>
          <linearGradient id="mg3" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#0f0f1a" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#0a0a0f" stopOpacity="1" />
          </linearGradient>
          <filter id="iblur"><feGaussianBlur in="SourceGraphic" stdDeviation="2" /></filter>
        </defs>
        <path d="M0,300 Q200,150 400,250 Q600,120 800,220 Q1000,100 1200,200 Q1350,150 1440,180 L1440,400 L0,400 Z" fill="url(#mg1)" filter="url(#iblur)" opacity="0.5">
          <animate attributeName="d" dur="20s" repeatCount="indefinite" values="M0,300 Q200,150 400,250 Q600,120 800,220 Q1000,100 1200,200 Q1350,150 1440,180 L1440,400 L0,400 Z;M0,280 Q200,170 400,230 Q600,140 800,200 Q1000,120 1200,210 Q1350,160 1440,190 L1440,400 L0,400 Z;M0,300 Q200,150 400,250 Q600,120 800,220 Q1000,100 1200,200 Q1350,150 1440,180 L1440,400 L0,400 Z" />
        </path>
        <path d="M0,320 Q150,200 350,280 Q550,160 750,260 Q950,140 1150,240 Q1300,180 1440,220 L1440,400 L0,400 Z" fill="url(#mg2)" filter="url(#iblur)" opacity="0.7">
          <animate attributeName="d" dur="15s" repeatCount="indefinite" values="M0,320 Q150,200 350,280 Q550,160 750,260 Q950,140 1150,240 Q1300,180 1440,220 L1440,400 L0,400 Z;M0,310 Q150,220 350,270 Q550,180 750,250 Q950,160 1150,230 Q1300,190 1440,210 L1440,400 L0,400 Z;M0,320 Q150,200 350,280 Q550,160 750,260 Q950,140 1150,240 Q1300,180 1440,220 L1440,400 L0,400 Z" />
        </path>
        <path d="M0,350 Q200,260 400,320 Q600,230 800,300 Q1000,220 1200,280 Q1350,250 1440,260 L1440,400 L0,400 Z" fill="url(#mg3)" opacity="0.9" />
        <circle cx="1100" cy="100" r="35" fill="rgba(240,215,140,0.05)" />
        <circle cx="1100" cy="100" r="20" fill="rgba(240,215,140,0.03)" />
      </svg>
    </div>
  );
}

/* ─── Feature Card ─── */
function FeatureCard({ icon, title, desc, delay }: { icon: string; title: string; desc: string; delay: number }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-30px' });
  return (
    <motion.div ref={ref} initial={{ opacity: 0, y: 30 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6, delay }} className="glass-card rounded-xl sm:rounded-2xl p-5 sm:p-6 lg:p-8 group cursor-pointer">
      <div className="text-3xl sm:text-4xl mb-3 sm:mb-4 group-hover:scale-110 transition-transform duration-300">{icon}</div>
      <h3 className="text-base sm:text-lg font-semibold text-[#d4a853] mb-2 tracking-wider" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>{title}</h3>
      <p className="text-[#a09888] text-xs sm:text-sm leading-relaxed">{desc}</p>
    </motion.div>
  );
}

/* ─── Typewriter ─── */
function TypewriterText({ text, delay = 0 }: { text: string; delay?: number }) {
  const [displayed, setDisplayed] = useState('');
  const [started, setStarted] = useState(false);
  useEffect(() => { const t = setTimeout(() => setStarted(true), delay); return () => clearTimeout(t); }, [delay]);
  useEffect(() => {
    if (!started) return;
    if (displayed.length < text.length) {
      const t = setTimeout(() => setDisplayed(text.slice(0, displayed.length + 1)), 80);
      return () => clearTimeout(t);
    }
  }, [displayed, text, started]);
  return <span>{displayed}{displayed.length < text.length && started && <span className="animate-pulse text-[#d4a853]">|</span>}</span>;
}

/* ─── Stat Counter ─── */
function StatCounter({ value, label, suffix = '' }: { value: number; label: string; suffix?: string }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const duration = 2000; const startTime = Date.now();
    const tick = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * value));
      if (progress < 1) requestAnimationFrame(tick);
    };
    tick();
  }, [inView, value]);
  return (
    <div ref={ref} className="text-center py-2">
      <div className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gradient-gold" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>
        {count}{suffix}
      </div>
      <div className="text-[#6a6260] text-xs sm:text-sm mt-1">{label}</div>
    </div>
  );
}

/* ─── Section Title ─── */
function SectionTitle({ tag, title, subtitle }: { tag: string; title: string; subtitle?: string }) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }} className="text-center mb-10 sm:mb-14">
      <span className="text-[#d4a853]/50 text-[10px] sm:text-xs tracking-[0.3em] sm:tracking-[0.5em] uppercase">{tag}</span>
      <h2 className="text-2xl sm:text-3xl lg:text-4xl xl:text-5xl text-gradient-gold mt-2 sm:mt-3 tracking-wider" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>
        {title}
      </h2>
      {subtitle && <p className="text-[#a09888] mt-3 sm:mt-4 max-w-xl mx-auto text-xs sm:text-sm leading-relaxed">{subtitle}</p>}
    </motion.div>
  );
}

/* ─── Home Page ─── */
export default function Home() {
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const heroOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const heroY = useTransform(scrollYProgress, [0, 0.5], [0, -30]);
  const scrollToContent = useCallback(() => { document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' }); }, []);

  return (
    <div className="bg-[#0a0a0f]">
      {/* ─── Hero ─── */}
      <section ref={heroRef} className="relative min-h-screen flex items-center justify-center overflow-hidden hero-gradient">
        <ParticleCanvas />
        <InkMountains />
        <motion.div style={{ opacity: heroOpacity, y: heroY }} className="relative z-10 w-full max-w-4xl mx-auto px-6 sm:px-8 text-center py-20 sm:py-0">
          {/* Decorative line */}
          <motion.div initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, delay: 0.2 }} className="mb-5 sm:mb-6">
            <svg width="80" height="16" viewBox="0 0 80 16" className="mx-auto">
              <line x1="0" y1="8" x2="28" y2="8" stroke="#d4a853" strokeWidth="0.5" opacity="0.5" />
              <circle cx="40" cy="8" r="2.5" fill="none" stroke="#d4a853" strokeWidth="0.5" opacity="0.5" />
              <line x1="52" y1="8" x2="80" y2="8" stroke="#d4a853" strokeWidth="0.5" opacity="0.5" />
            </svg>
          </motion.div>

          {/* Title */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.4 }}
            className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold text-gradient-gold tracking-[0.15em] sm:tracking-[0.2em] mb-3 sm:mb-4"
            style={{ fontFamily: "'ZCOOL XiaoWei', serif", lineHeight: 1.2 }}
          >
            华夏灵境
          </motion.h1>

          {/* Subtitle */}
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.8 }} className="mb-1.5">
            <p className="text-sm sm:text-base lg:text-lg text-[#a09888] tracking-[0.15em] sm:tracking-[0.3em]" style={{ fontFamily: "'Noto Serif SC', serif" }}>
              <TypewriterText text="AI 驱动的中国传统文化数字创意平台" delay={1200} />
            </p>
          </motion.div>

          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 0.25 }} transition={{ duration: 0.8, delay: 1.5 }} className="text-[10px] sm:text-xs text-[#6a6260] tracking-[0.2em] sm:tracking-[0.4em] mb-8 sm:mb-10 uppercase">
            Huaxia Spirit Realm · Generative AI × Chinese Culture
          </motion.p>

          {/* Buttons */}
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 1.8 }} className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
            <Link to="/create" className="w-full sm:w-auto">
              <button className="w-full sm:w-auto group relative px-8 sm:px-10 py-3 sm:py-4 rounded-full text-sm sm:text-base font-bold tracking-wider overflow-hidden transition-all duration-300 hover:shadow-[0_0_30px_rgba(212,168,83,0.25)] hover:scale-105"
                style={{ background: 'linear-gradient(135deg, #a07830, #d4a853, #a07830)', color: '#0a0a0f' }}>
                <span className="relative z-10">✦ 开始创作</span>
              </button>
            </Link>
            <Link to="/gallery" className="w-full sm:w-auto">
              <button className="w-full sm:w-auto px-8 sm:px-10 py-3 sm:py-4 border border-[#d4a853]/30 rounded-full text-[#d4a853] text-sm sm:text-base tracking-wider hover:border-[#d4a853]/60 hover:bg-[#d4a853]/5 transition-all duration-300">
                探索文化 →
              </button>
            </Link>
          </motion.div>

          {/* Scroll indicator */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 3 }} className="absolute -bottom-16 sm:bottom-8 left-1/2 -translate-x-1/2 cursor-pointer" onClick={scrollToContent}>
            <motion.div animate={{ y: [0, 8, 0] }} transition={{ duration: 2, repeat: Infinity }} className="flex flex-col items-center gap-1.5">
              <span className="text-[#6a6260] text-[10px] sm:text-xs tracking-widest">向下滚动</span>
              <svg width="16" height="24" viewBox="0 0 20 30">
                <rect x="7" y="0" width="6" height="16" rx="3" fill="none" stroke="#d4a853" strokeWidth="1" opacity="0.4" />
                <motion.circle cx="10" cy="6" r="1.5" fill="#d4a853" opacity="0.6" animate={{ cy: [6, 10, 6] }} transition={{ duration: 2, repeat: Infinity }} />
              </svg>
            </motion.div>
          </motion.div>
        </motion.div>
      </section>

      {/* ─── Features ─── */}
      <section id="features" className="relative py-16 sm:py-20 lg:py-28 bg-ink-wash">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionTitle tag="Core Features" title="AI · 文化 · 创意" subtitle="融合生成式人工智能与中华五千年文明，开创文化数字创作新纪元" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 lg:gap-6">
            <FeatureCard icon="🎨" title="AI 国风创作" desc="输入灵感文字，AI 自动生成国风艺术作品、诗词与文化解析。" delay={0} />
            <FeatureCard icon="✂️" title="非遗 AI 工坊" desc="AI 驱动剪纸、脸谱、青花瓷、书法等非遗技艺的数字化创作。" delay={0.08} />
            <FeatureCard icon="👤" title="数字文化人物" desc="与李白、杜甫、苏轼等历史名人进行 AI 对话，跨越千年交流。" delay={0.16} />
            <FeatureCard icon="📜" title="文化长廊" desc="沉浸式时间轴展示秦汉至现代的文化发展历程与动态叙事。" delay={0.24} />
          </div>
        </div>
      </section>

      {/* ─── Stats ─── */}
      <section className="py-12 sm:py-16 border-y border-[#d4a853]/5">
        <div className="max-w-4xl mx-auto px-4 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCounter value={5000} suffix="+" label="传统文化元素" />
          <StatCounter value={200} suffix="+" label="非遗技艺数字化" />
          <StatCounter value={50} suffix="+" label="历史数字人物" />
          <StatCounter value={8} suffix="个" label="朝代文化展示" />
        </div>
      </section>

      {/* ─── Innovation ─── */}
      <section className="py-16 sm:py-20 lg:py-28 relative overflow-hidden">
        <div className="absolute inset-0 hero-gradient opacity-40" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionTitle tag="Innovation" title="科技赋能 · 文化传承" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 lg:gap-6">
            {[
              { icon: '🤖', title: '生成式 AI 融合', desc: '利用生成式人工智能技术，将传统文化元素转化为数字艺术作品，实现个性化文化体验。', tag: 'AI 创新' },
              { icon: '🏛️', title: '数字文化保护', desc: '通过 AI 技术对非遗文化进行数字化保存与再现，让珍贵的文化遗产在数字世界中获得永生。', tag: '文化保护' },
              { icon: '🌏', title: '沉浸式交互体验', desc: '结合 Web 交互技术与数字艺术设计，打造沉浸式国风体验，身临其境感受中华文化之美。', tag: '交互设计' },
              { icon: '📱', title: '年轻化文化表达', desc: '以年轻人喜闻乐见的数字形式呈现传统文化，降低文化接触门槛，增强青年文化认同感。', tag: '文化传播' },
            ].map((item, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }} className="glass-card rounded-xl sm:rounded-2xl p-5 sm:p-6 lg:p-8">
                <div className="flex items-start gap-3 sm:gap-4">
                  <span className="text-2xl sm:text-3xl shrink-0">{item.icon}</span>
                  <div className="min-w-0">
                    <span className="inline-block text-[10px] px-2 py-0.5 rounded-full border text-[#d4a853]" style={{ background: 'rgba(212,168,83,0.08)', borderColor: 'rgba(212,168,83,0.15)' }}>{item.tag}</span>
                    <h3 className="text-base sm:text-lg font-semibold text-[#e8e0d0] mt-1.5 mb-1.5" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>{item.title}</h3>
                    <p className="text-[#a09888] text-xs sm:text-sm leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Applications ─── */}
      <section className="py-16 sm:py-20 lg:py-28 bg-ink-wash">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionTitle tag="Applications" title="应用场景" />
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
            {[
              { icon: '🏔️', title: '文旅产业', items: ['景区互动体验', '数字文化展览', '文创产品生成'] },
              { icon: '🏛️', title: '博物馆', items: ['AI 数字讲解', '沉浸式导览', '文物数字化'] },
              { icon: '🎓', title: '教育行业', items: ['传统文化教学', 'AI 艺术课程', '互动文化教育'] },
              { icon: '🎭', title: '文创产业', items: ['国风设计生成', 'IP 创意创作', '数字艺术发行'] },
            ].map((item, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }} className="glass-card rounded-xl sm:rounded-2xl p-4 sm:p-6 text-center group">
                <span className="text-3xl sm:text-4xl block mb-2 sm:mb-3">{item.icon}</span>
                <h3 className="text-[#d4a853] text-sm sm:text-base lg:text-lg mb-2 sm:mb-3" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>{item.title}</h3>
                <div className="flex flex-col gap-1">
                  {item.items.map((sub, j) => (
                    <span key={j} className="text-[#6a6260] text-[11px] sm:text-xs">· {sub}</span>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA ─── */}
      <section className="py-16 sm:py-20 lg:py-28 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-[#0a0a0f] via-[#111118]/30 to-[#0a0a0f]" />
        <div className="relative max-w-2xl mx-auto px-4 text-center">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl text-gradient-gold tracking-wider mb-4 sm:mb-6" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>
              开启你的文化之旅
            </h2>
            <p className="text-[#a09888] text-xs sm:text-sm lg:text-base leading-relaxed mb-6 sm:mb-8">
              在这里，每一笔都是对传统文化的致敬，每一次创作都是与千年文明的对话。<br className="hidden sm:block" />
              让 AI 成为你探索中华文化的向导。
            </p>
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
              <Link to="/create">
                <button className="group relative px-8 sm:px-10 py-3 sm:py-4 rounded-full text-sm sm:text-base font-bold tracking-wider overflow-hidden transition-all duration-300 hover:shadow-[0_0_30px_rgba(212,168,83,0.25)] hover:scale-105"
                  style={{ background: 'linear-gradient(135deg, #a07830, #d4a853, #a07830)', color: '#0a0a0f' }}>
                  <span className="relative z-10">✦ 立即体验</span>
                </button>
              </Link>
              <Link to="/digital-human">
                <button className="px-8 sm:px-10 py-3 sm:py-4 border border-[#d4a853]/30 rounded-full text-[#d4a853] text-sm sm:text-base tracking-wider hover:border-[#d4a853]/60 hover:bg-[#d4a853]/5 transition-all duration-300">
                  与古人对话 →
                </button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
