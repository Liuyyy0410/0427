import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { isImageAIConfigured, generateImage } from '../api/ai';

/* ─── Types ─── */
type WorkshopType = 'papercut' | 'opera' | 'porcelain' | 'calligraphy';
const workshops: { id: WorkshopType; name: string; icon: string; desc: string; placeholder: string; info: string; prompt: string }[] = [
  { 
    id: 'papercut', 
    name: 'AI 剪纸', 
    icon: '✂️', 
    desc: '输入主题，生成精美剪纸图案', 
    placeholder: '例如：福字、春花、喜鹊...', 
    info: '中国剪纸艺术已有1500多年历史，2009年入选联合国教科文组织非物质文化遗产名录。',
    prompt: 'Chinese paper cutting art, red paper, traditional pattern, intricate details, white background'
  },
  { 
    id: 'opera', 
    name: 'AI 京剧脸谱', 
    icon: '🎭', 
    desc: '选择性格和色彩，生成脸谱', 
    placeholder: '选择性格与色彩', 
    info: '京剧脸谱是中国传统戏曲独特的化妆艺术，不同颜色代表不同性格特征。',
    prompt: 'Beijing opera facial makeup, traditional Chinese opera mask, colorful, dramatic, cultural art'
  },
  { 
    id: 'porcelain', 
    name: 'AI 青花瓷', 
    icon: '🏺', 
    desc: '生成传统青花瓷纹样', 
    placeholder: '例如：牡丹、龙凤、山水...', 
    info: '青花瓷起源于唐代，以钴蓝色料在白色瓷胎上手绘纹饰，蓝白相映，清新雅丽。',
    prompt: 'Blue and white porcelain, traditional Chinese ceramic, cobalt blue pattern, floral design, white background'
  },
  { 
    id: 'calligraphy', 
    name: 'AI 书法', 
    icon: '✒️', 
    desc: '输入文字，生成书法作品', 
    placeholder: '例如：天道酬勤、厚德载物...', 
    info: '中国书法是以毛笔为工具的线条艺术，有三千多年历史，被列为联合国非遗。',
    prompt: 'Chinese calligraphy art, brush writing, ink on rice paper, traditional style, elegant strokes'
  },
];

/* ─── Heritage Page ─── */
export default function Heritage() {
  const [activeWorkshop, setActiveWorkshop] = useState<WorkshopType | null>(null);
  const [inputText, setInputText] = useState('');
  const [operaColor, setOperaColor] = useState('red');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generated, setGenerated] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [error, setError] = useState('');
  const currentWorkshop = workshops.find(w => w.id === activeWorkshop);
  const imageAIReady = isImageAIConfigured();

  const handleGenerate = useCallback(async () => {
    setIsGenerating(true);
    setGenerated(false);
    setError('');
    setImageUrl('');

    try {
      if (imageAIReady) {
        // 使用真实 AI 生成图像
        const workshop = workshops.find(w => w.id === activeWorkshop);
        if (!workshop) throw new Error('工坊未找到');

        let prompt = workshop.prompt;
        
        // 根据不同工坊类型构建提示词
        if (activeWorkshop === 'papercut') {
          prompt += `, ${inputText || '福字'} theme`;
        } else if (activeWorkshop === 'opera') {
          const colorMap: Record<string, string> = {
            red: 'red',
            black: 'black',
            white: 'white',
            blue: 'blue',
            gold: 'gold',
            green: 'green'
          };
          prompt += `, ${inputText || '忠义'} character, ${colorMap[operaColor] || 'red'} color scheme`;
        } else if (activeWorkshop === 'porcelain') {
          prompt += `, ${inputText || '牡丹'} pattern`;
        } else if (activeWorkshop === 'calligraphy') {
          prompt += `, ${inputText || '天道酬勤'} text`;
        }

        prompt += ', high quality, detailed, cultural heritage, traditional Chinese art';

        const generatedImageUrl = await generateImage(prompt, {
          imageSize: '1024x1024',
          batchSize: 1,
          numInferenceSteps: 20,
          guidanceScale: 7.5,
        });
        
        setImageUrl(generatedImageUrl);
      } else {
        setError('AI 绘图未配置，使用本地渲染');
        // 这里可以保留本地 Canvas 渲染作为备用
      }
      
      setGenerated(true);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : '生成失败';
      setError(msg);
      setGenerated(true);
    } finally {
      setIsGenerating(false);
    }
  }, [activeWorkshop, inputText, operaColor, imageAIReady]);

  return (
    <div className="min-h-screen bg-[#0a0a0f] pt-20 sm:pt-24 pb-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8 sm:mb-10">
          <span className="text-[#d4a853]/50 text-[10px] sm:text-xs tracking-[0.3em] sm:tracking-[0.5em] uppercase">Intangible Heritage</span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl text-gradient-gold mt-2 tracking-wider" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>非遗 AI 工坊</h1>
          <p className="text-[#a09888] mt-2 sm:mt-3 text-xs sm:text-sm max-w-lg mx-auto">通过 AI 技术实现中国非遗文化数字化创作，让传统技艺在数字世界焕发新生</p>
          {/* AI 状态指示 */}
          <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] sm:text-xs"
            style={{ background: imageAIReady ? 'rgba(91,140,90,0.1)' : 'rgba(160,152,136,0.1)', border: `1px solid ${imageAIReady ? 'rgba(91,140,90,0.3)' : 'rgba(160,152,136,0.2)'}` }}>
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: imageAIReady ? '#5b8c5a' : '#6a6260' }} />
            <span style={{ color: imageAIReady ? '#5b8c5a' : '#6a6260' }}>
              {imageAIReady ? 'AI 绘图已连接' : '绘图演示模式'}
            </span>
          </div>
        </motion.div>

        {!activeWorkshop ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {workshops.map((w, i) => (
              <motion.button key={w.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
                onClick={() => { setActiveWorkshop(w.id); setGenerated(false); setInputText(''); setImageUrl(''); }}
                className="glass-card rounded-xl sm:rounded-2xl p-4 sm:p-6 lg:p-8 text-center group">
                <span className="text-3xl sm:text-4xl lg:text-5xl block mb-2 sm:mb-3 group-hover:scale-110 transition-transform duration-300">{w.icon}</span>
                <h3 className="text-[#d4a853] text-sm sm:text-base lg:text-lg tracking-wider mb-1 sm:mb-2" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>{w.name}</h3>
                <p className="text-[#6a6260] text-[10px] sm:text-xs lg:text-sm mb-2 sm:mb-3">{w.desc}</p>
                <span className="text-[#d4a853] text-[10px] sm:text-xs opacity-0 group-hover:opacity-100 transition-opacity">进入工坊 →</span>
              </motion.button>
            ))}
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div key={activeWorkshop} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }}>
              <button onClick={() => { setActiveWorkshop(null); setGenerated(false); setImageUrl(''); }} className="mb-4 sm:mb-5 text-[#a09888] hover:text-[#d4a853] transition-colors text-xs sm:text-sm">← 返回工坊列表</button>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
                {/* Controls */}
                <div className="glass-card rounded-xl sm:rounded-2xl p-4 sm:p-6">
                  <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-5">
                    <span className="text-2xl sm:text-3xl">{currentWorkshop?.icon}</span>
                    <h2 className="text-[#d4a853] text-lg sm:text-xl tracking-wider" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>{currentWorkshop?.name}</h2>
                  </div>
                  {activeWorkshop !== 'opera' ? (
                    <div className="mb-4">
                      <label className="text-[#a09888] text-xs sm:text-sm mb-1.5 block">创作主题</label>
                      <input type="text" value={inputText} onChange={(e) => setInputText(e.target.value)} placeholder={currentWorkshop?.placeholder}
                        className="w-full bg-[#0a0a0f]/60 border border-[#d4a853]/10 rounded-lg sm:rounded-xl px-3 sm:px-4 py-2.5 sm:py-3 text-[#e8e0d0] text-xs sm:text-sm focus:outline-none focus:border-[#d4a853]/25 transition-colors" />
                    </div>
                  ) : (
                    <>
                      <div className="mb-4">
                        <label className="text-[#a09888] text-xs sm:text-sm mb-2 block">角色性格</label>
                        <div className="flex flex-wrap gap-1.5 sm:gap-2">
                          {['忠义', '刚正', '狡诈', '威猛', '儒雅', '豪放'].map((p) => (
                            <button key={p} onClick={() => setInputText(p)}
                              className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-[10px] sm:text-xs border transition-all ${inputText === p ? 'border-[#d4a853]/40 bg-[#d4a853]/10 text-[#d4a853]' : 'border-[#d4a853]/10 text-[#6a6260] hover:border-[#d4a853]/20'}`}>{p}</button>
                          ))}
                        </div>
                      </div>
                      <div className="mb-4">
                        <label className="text-[#a09888] text-xs sm:text-sm mb-2 block">主色调</label>
                        <div className="flex flex-wrap gap-1.5 sm:gap-2">
                          {[{ id: 'red', name: '红·忠义', c: '#c41e24' }, { id: 'black', name: '黑·刚正', c: '#333' }, { id: 'white', name: '白·奸诈', c: '#f0f0f0' }, { id: 'blue', name: '蓝·刚烈', c: '#2d5aa0' }, { id: 'gold', name: '金·神圣', c: '#d4a853' }, { id: 'green', name: '绿·侠义', c: '#2d6a4f' }].map((c) => (
                            <button key={c.id} onClick={() => setOperaColor(c.id)}
                              className={`flex items-center gap-1.5 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg text-[10px] sm:text-xs border transition-all ${operaColor === c.id ? 'border-[#d4a853]/40 bg-[#d4a853]/10' : 'border-[#d4a853]/10'}`}>
                              <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: c.c }} />{c.name}
                            </button>
                          ))}
                        </div>
                      </div>
                    </>
                  )}
                  <button onClick={handleGenerate} disabled={isGenerating}
                    className="w-full py-2.5 sm:py-3 rounded-lg sm:rounded-xl font-bold tracking-wider text-xs sm:text-sm transition-all duration-300 text-[#0a0a0f] hover:shadow-[0_0_20px_rgba(212,168,83,0.2)] disabled:opacity-50"
                    style={{ background: 'linear-gradient(135deg, #a07830, #d4a853, #a07830)' }}>
                    {isGenerating ? 'AI 创作中...' : `✦ 生成${currentWorkshop?.name.replace('AI ', '')}`}
                  </button>
                  <div className="mt-4 sm:mt-5 p-3 sm:p-4 bg-[#0a0a0f]/30 rounded-lg sm:rounded-xl">
                    <h4 className="text-[#d4a853] text-[10px] sm:text-xs mb-1.5">📚 文化小知识</h4>
                    <p className="text-[#6a6260] text-[10px] sm:text-xs leading-relaxed">{currentWorkshop?.info}</p>
                  </div>
                </div>

                {/* Result */}
                <div className="glass-card rounded-xl sm:rounded-2xl p-4 sm:p-6">
                  <h3 className="text-[#d4a853] text-base sm:text-lg mb-3 tracking-wider" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>✦ 生成结果</h3>
                  <div className="relative rounded-xl overflow-hidden bg-[#0a0a0f]/50" style={{ aspectRatio: '1' }}>
                    {imageUrl ? (
                      <img src={imageUrl} alt="AI 生成的非遗作品" className="w-full h-full object-contain" />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-center text-[#6a6260]">
                          <span className="text-3xl block mb-2 opacity-30">{currentWorkshop?.icon}</span>
                          <p className="text-xs">设置参数后点击生成</p>
                        </div>
                      </div>
                    )}
                    {isGenerating && (
                      <div className="absolute inset-0 flex items-center justify-center bg-[#0a0a0f]/80">
                        <div className="text-center">
                          <div className="w-12 h-12 mx-auto mb-2 border-2 border-[#d4a853]/20 border-t-[#d4a853] rounded-full animate-spin" />
                          <p className="text-[#d4a853] text-xs">AI 创作中...</p>
                        </div>
                      </div>
                    )}
                  </div>
                  {error && (
                    <div className="mt-3 bg-[#c41e24]/10 border border-[#c41e24]/20 rounded-lg p-2.5 text-[#e74c3c] text-[10px]">
                      ⚠️ {error}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
