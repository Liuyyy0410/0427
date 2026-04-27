import { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { isAIConfigured, isImageAIConfigured, generatePoem as aiGeneratePoem, generateAnalysis as aiGenerateAnalysis, generateImage as aiGenerateImage } from '../api/ai';

/* ─── 本地备用诗词生成 ─── */
function localGeneratePoem(prompt: string) {
  const kw = prompt.toLowerCase();
  const sets = [
    { k: ['长安', '未来', '城市', '科技'], title: '《未来长安赋》', poem: '万里长安入梦中，\n霓虹闪烁接天穹。\n千年古韵融新技，\n丝路悠悠向太空。' },
    { k: ['敦煌', '飞天', '沙漠'], title: '《赛博飞天》', poem: '莫高窟上飞天舞，\n数据流光映彩霞。\n千年壁画今犹在，\nAI 重绘旧芳华。' },
    { k: ['故宫', '紫禁', '皇宫'], title: '《水墨故宫》', poem: '朱墙碧瓦入云霄，\n水墨丹青任意描。\n六百年来风雨过，\n宫阙巍峨看今朝。' },
    { k: ['山水', '江', '河', '湖'], title: '《山水清音》', poem: '青山隐隐水迢迢，\n墨染云烟入画桥。\n渔舟唱晚归来处，\n一江明月一江潮。' },
  ];
  for (const s of sets) { if (s.k.some((k) => kw.includes(k))) return `${s.title}\n${s.poem}`; }
  return '《灵境吟》\n键盘敲落万行诗，\nAI 执笔绘丹青。\n古今交汇灵境里，\n华夏文明代代兴。';
}

function localGenerateAnalysis(prompt: string, style: string): string[] {
  const kw = prompt.toLowerCase();
  const styleName = style === 'ink' ? '传统水墨' : style === 'cyber' ? '赛博国风' : style === 'blue' ? '青花瓷韵' : '朱砂金彩';
  let base = [
    `🏛️ 历史背景：中华文化源远流长，从先秦诸子百家到唐宋诗词盛世，每个时代都有独特的文化印记。`,
    `🎨 文化元素：作品融合了多种传统文化元素，通过AI生成技术实现了古典与现代的对话。`,
    `🖌️ 艺术风格：运用${styleName}表现手法，虚实结合，意境深远。`,
  ];
  if (kw.includes('长安') || kw.includes('唐')) base[0] = '🏛️ 历史背景：长安（今西安）是唐朝首都，当时世界最大城市之一，人口超百万。';
  else if (kw.includes('敦煌') || kw.includes('飞天')) base[0] = '🏛️ 历史背景：敦煌莫高窟始建于公元366年，现存壁画45000平方米，是世界文化遗产。';
  else if (kw.includes('故宫') || kw.includes('紫禁')) base[0] = '🏛️ 历史背景：故宫始建于明永乐四年（1406年），是中国明清两代皇家宫殿，占地72万平方米。';
  return base;
}

/* ─── Typewriter ─── */
function Typewriter({ text, speed = 50 }: { text: string; speed?: number }) {
  const [displayed, setDisplayed] = useState('');
  const [done, setDone] = useState(false);
  const prevRef = useRef(text);
  useEffect(() => {
    if (prevRef.current !== text) { setDisplayed(''); setDone(false); prevRef.current = text; }
    let i = displayed.length;
    const iv = setInterval(() => { i++; setDisplayed(text.slice(0, i)); if (i >= text.length) { clearInterval(iv); setDone(true); } }, speed);
    return () => clearInterval(iv);
  }, [text, speed]);
  return <span>{displayed.split('\n').map((l, i) => <span key={i}>{l}{i < displayed.split('\n').length - 1 && <br />}</span>)}{!done && <span className="animate-pulse text-[#d4a853]">▊</span>}</span>;
}

/* ─── Create Page ─── */
const styles = [
  { id: 'ink', name: '水墨丹青', icon: '🖌️', prompt: 'traditional Chinese ink wash painting style, black and white, elegant brushstrokes, rice paper texture' },
  { id: 'cyber', name: '赛博国风', icon: '🌃', prompt: 'cyberpunk Chinese style, neon lights, futuristic traditional architecture, glowing elements, digital art' },
  { id: 'blue', name: '青花瓷韵', icon: '🏺', prompt: 'blue and white porcelain style, Chinese ceramic patterns, cobalt blue on white, traditional motifs' },
  { id: 'red', name: '朱砂金彩', icon: '🏮', prompt: 'vermilion and gold Chinese style, red and gold colors, festive atmosphere, traditional decorations' },
];
const examples = ['未来长安城', '赛博敦煌飞天', '水墨风故宫', '唐代科技城市', '江南山水梦境', '龙凤呈祥'];

export default function Create() {
  const [prompt, setPrompt] = useState('');
  const [selectedStyle, setSelectedStyle] = useState('ink');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generated, setGenerated] = useState(false);
  const [poemText, setPoemText] = useState('');
  const [analysisData, setAnalysisData] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const aiReady = isAIConfigured();
  const imageAIReady = isImageAIConfigured();

  const handleGenerate = useCallback(async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true); setGenerated(false); setError(''); setImageUrl('');

    try {
      // ─── 图像生成（真实AI或降级到Canvas） ───
      const styleConfig = styles.find(s => s.id === selectedStyle);
      const imagePrompt = `${prompt}, ${styleConfig?.prompt || ''}, Chinese traditional art, high quality, detailed`;
      
      if (imageAIReady) {
        // 使用真实 AI 生成图像
        try {
          const generatedImageUrl = await aiGenerateImage(imagePrompt, {
            imageSize: '1024x1024',
            batchSize: 1,
            numInferenceSteps: 20,
            guidanceScale: 7.5,
          });
          setImageUrl(generatedImageUrl);
        } catch (imgErr) {
          console.error('AI 图像生成失败:', imgErr);
          setError('AI 图像生成失败，已降级到本地渲染');
        }
      }

      // ─── 诗词生成 ───
      if (aiReady) {
        const poem = await aiGeneratePoem(prompt);
        setPoemText(poem);
      } else {
        setPoemText(localGeneratePoem(prompt));
      }

      // ─── 文化解析 ───
      if (aiReady) {
        const analysis = await aiGenerateAnalysis(prompt, selectedStyle);
        setAnalysisData(analysis.split('\n').filter((s: string) => s.trim()));
      } else {
        setAnalysisData(localGenerateAnalysis(prompt, selectedStyle));
      }

      setGenerated(true);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : '生成失败';
      setError(msg);
      setPoemText(localGeneratePoem(prompt));
      setAnalysisData(localGenerateAnalysis(prompt, selectedStyle));
      setGenerated(true);
    }

    setIsGenerating(false);
  }, [prompt, selectedStyle, aiReady, imageAIReady]);

  return (
    <div className="min-h-screen bg-[#0a0a0f] pt-20 sm:pt-24 pb-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
          <span className="text-[#d4a853]/50 text-[10px] sm:text-xs tracking-[0.3em] uppercase">AI Creation</span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl text-gradient-gold mt-2 tracking-wider" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>AI 国风创作</h1>
          <p className="text-[#a09888] mt-2 text-xs sm:text-sm max-w-lg mx-auto">输入灵感文字，AI 自动生成国风艺术作品、诗词与文化解析</p>
          {/* AI 状态指示 */}
          <div className="mt-2 flex items-center justify-center gap-2 flex-wrap">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] sm:text-xs"
              style={{ background: aiReady ? 'rgba(91,140,90,0.1)' : 'rgba(160,152,136,0.1)', border: `1px solid ${aiReady ? 'rgba(91,140,90,0.3)' : 'rgba(160,152,136,0.2)'}` }}>
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: aiReady ? '#5b8c5a' : '#6a6260' }} />
              <span style={{ color: aiReady ? '#5b8c5a' : '#6a6260' }}>
                {aiReady ? 'AI 文字已连接' : '文字演示模式'}
              </span>
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] sm:text-xs"
              style={{ background: imageAIReady ? 'rgba(91,140,90,0.1)' : 'rgba(160,152,136,0.1)', border: `1px solid ${imageAIReady ? 'rgba(91,140,90,0.3)' : 'rgba(160,152,136,0.2)'}` }}>
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: imageAIReady ? '#5b8c5a' : '#6a6260' }} />
              <span style={{ color: imageAIReady ? '#5b8c5a' : '#6a6260' }}>
                {imageAIReady ? 'AI 绘图已连接' : '绘图演示模式'}
              </span>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-5 sm:gap-6">
          {/* Left - Input */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 }} className="lg:col-span-2">
            <div className="glass-card rounded-xl sm:rounded-2xl p-4 sm:p-6">
              <h2 className="text-[#d4a853] text-base sm:text-lg mb-4 tracking-wider" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>✦ 创作输入</h2>
              <div className="mb-4">
                <label className="text-[#a09888] text-xs sm:text-sm mb-1.5 block">描述你的创意灵感</label>
                <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="例如：未来长安城、赛博敦煌飞天、水墨风故宫..."
                  className="w-full h-24 sm:h-28 bg-[#0a0a0f]/60 border border-[#d4a853]/10 rounded-xl p-3 sm:p-4 text-[#e8e0d0] text-xs sm:text-sm resize-none focus:outline-none focus:border-[#d4a853]/25 transition-colors leading-relaxed" />
              </div>
              <div className="mb-4">
                <label className="text-[#a09888] text-xs sm:text-sm mb-2 block">选择艺术风格</label>
                <div className="grid grid-cols-2 gap-2">
                  {styles.map((s) => (
                    <button key={s.id} onClick={() => setSelectedStyle(s.id)}
                      className={`p-2.5 rounded-lg border text-left transition-all ${selectedStyle === s.id ? 'border-[#d4a853]/40 bg-[#d4a853]/10' : 'border-[#d4a853]/10 hover:border-[#d4a853]/20'}`}>
                      <span className="text-base">{s.icon}</span>
                      <div className="text-xs font-medium text-[#e8e0d0] mt-0.5">{s.name}</div>
                    </button>
                  ))}
                </div>
              </div>
              <div className="mb-4">
                <label className="text-[#a09888] text-xs sm:text-sm mb-1.5 block">灵感示例</label>
                <div className="flex flex-wrap gap-1.5">
                  {examples.map((p) => (
                    <button key={p} onClick={() => setPrompt(p)} className="px-2 py-1 text-[10px] rounded-full border border-[#d4a853]/10 text-[#6a6260] hover:text-[#d4a853] hover:border-[#d4a853]/25 transition-all">{p}</button>
                  ))}
                </div>
              </div>
              <button onClick={handleGenerate} disabled={!prompt.trim() || isGenerating}
                className={`w-full py-3 rounded-xl font-bold tracking-wider text-xs sm:text-sm transition-all duration-300 ${!prompt.trim() || isGenerating ? 'bg-[#3a3a4a]/30 text-[#6a6260] cursor-not-allowed' : 'text-[#0a0a0f] hover:shadow-[0_0_25px_rgba(212,168,83,0.25)] hover:scale-[1.01]'}`}
                style={!prompt.trim() || isGenerating ? {} : { background: 'linear-gradient(135deg, #a07830, #d4a853, #a07830)' }}>
                {isGenerating ? (
                  <span className="flex items-center justify-center gap-2"><svg className="animate-spin h-4 w-4" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>AI 创作中...</span>
                ) : `✦ 开始 AI 创作`}
              </button>
            </div>
          </motion.div>

          {/* Right - Results */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25 }} className="lg:col-span-3 space-y-4 sm:space-y-5">
            {/* Image */}
            <div className="glass-card rounded-xl sm:rounded-2xl p-4 sm:p-6">
              <h2 className="text-[#d4a853] text-base sm:text-lg mb-3 tracking-wider" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>✦ AI 艺术作品</h2>
              <div className="relative rounded-xl overflow-hidden bg-[#0a0a0f]/50" style={{ aspectRatio: '1/1' }}>
                {imageUrl ? (
                  <img src={imageUrl} alt="AI 生成的艺术作品" className="w-full h-full object-contain" />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center text-[#6a6260]"><span className="text-3xl block mb-2 opacity-30">🎨</span><p className="text-xs">输入灵感，点击生成</p></div>
                  </div>
                )}
                {isGenerating && (
                  <div className="absolute inset-0 flex items-center justify-center bg-[#0a0a0f]/80">
                    <div className="text-center">
                      <div className="relative w-14 h-14 mx-auto mb-3">
                        <div className="absolute inset-0 border-2 border-[#d4a853]/20 rounded-full" />
                        <div className="absolute inset-0 border-2 border-transparent border-t-[#d4a853] rounded-full animate-spin" />
                      </div>
                      <p className="text-[#d4a853] text-xs">{imageAIReady ? 'AI 正在绘图...' : '准备中...'}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="bg-[#c41e24]/10 border border-[#c41e24]/20 rounded-lg p-3 text-[#e74c3c] text-xs">
                ⚠️ {error}
              </div>
            )}

            {/* Poem & Analysis */}
            <AnimatePresence>
              {generated && (
                <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                  {poemText && (
                    <div className="glass-card rounded-xl p-4 sm:p-6">
                      <h2 className="text-[#d4a853] text-base sm:text-lg mb-3 tracking-wider" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>✦ AI 诗词生成</h2>
                      <div className="bg-[#0a0a0f]/30 rounded-xl p-4 sm:p-5 text-center">
                        <p className="text-sm sm:text-base text-[#e8e0d0] leading-loose tracking-wider" style={{ fontFamily: "'Noto Serif SC', serif" }}>
                          <Typewriter text={poemText} speed={60} />
                        </p>
                      </div>
                    </div>
                  )}
                  {analysisData.length > 0 && (
                    <div className="glass-card rounded-xl p-4 sm:p-6">
                      <h2 className="text-[#d4a853] text-base sm:text-lg mb-3 tracking-wider" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>✦ AI 文化解析</h2>
                      <div className="space-y-2.5">
                        {analysisData.map((a, i) => (
                          <div key={i} className="bg-[#0a0a0f]/30 rounded-lg p-3 text-[#a09888] text-xs sm:text-sm leading-relaxed">{a}</div>
                        ))}
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
