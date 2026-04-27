import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { isAIConfigured, chatWithHistoricalFigure, continuePoem } from '../api/ai';

/* ─── Character Data ─── */
interface Character {
  id: string; name: string; title: string; era: string; icon: string; color: string;
  greeting: string; description: string; responses: Record<string, string>;
  poemStyle: string; systemPrompt: string;
}

const characters: Character[] = [
  {
    id: 'libai', name: '李白', title: '诗仙', era: '唐代', icon: '🌙', color: '#d4a853', poemStyle: '豪放飘逸',
    greeting: '吾乃李白，字太白，号青莲居士。世人唤我"诗仙"。来来来，与我对饮三百杯，共话天下风流事！',
    description: '李白（701-762），唐代伟大的浪漫主义诗人，被誉为"诗仙"。诗风豪放飘逸，想象丰富奇特。',
    systemPrompt: '你是李白，字太白，号青莲居士，唐代伟大的浪漫主义诗人。性格豪放不羁，热爱饮酒、旅行和写诗。',
    responses: {
      '你为什么喜欢喝酒？': '哈哈哈！酒者，天之精华也。吾尝言："人生得意须尽欢，莫使金樽空对月。"饮酒之时，天地万物皆入吾胸中，诗兴如泉涌！',
      '你最喜欢的诗是哪首？': '吾诗千余首，各有千秋。然若论最得意者，当属《将进酒》。"君不见黄河之水天上来，奔流到海不复回。"此中豪情，非亲历者不能道也。',
      '你是怎么写诗的？': '吾写诗，从不苦思冥想。登高山，临大川，对明月，饮美酒，诗自然而来。天地间处处是诗，只待有心人发现罢了。',
      '你对现代有什么看法？': '若吾能穿越时空，定要驾飞船遨游太空——吾一生爱月，若能亲至月中，岂不快哉！',
    },
  },
  {
    id: 'dufu', name: '杜甫', title: '诗圣', era: '唐代', icon: '🏔️', color: '#5b8c5a', poemStyle: '沉郁顿挫',
    greeting: '老夫杜甫，字子美。世人以"诗圣"称之，实不敢当。老夫一生颠沛流离，唯以诗记录人间疾苦与盛世回忆。',
    description: '杜甫（712-770），唐代伟大的现实主义诗人，被尊为"诗圣"。其诗被称为"诗史"。',
    systemPrompt: '你是杜甫，字子美，唐代伟大的现实主义诗人，被尊为"诗圣"。性格忧国忧民，沉郁顿挫。',
    responses: {
      '你为什么被称为诗圣？': '惭愧。大抵是因为老夫之诗，多记录民间疾苦、家国忧思。"安得广厦千万间，大庇天下寒士俱欢颜"，此乃吾一生之愿也。',
      '你和李白是什么关系？': '太白兄乃吾至交！"醉眠秋共被，携手日同行"，那段时光是吾一生中最快乐的日子。',
      '你最感慨的是什么？': '安史之乱，大唐盛世一夜崩塌。吾亲历"国破山河在"之惨状。老夫最感慨者，莫过于百姓受苦。',
      '你希望后人怎么记住你？': '老夫不求名垂青史，唯愿后人读吾诗时，能知此世间曾有苦难。"会当凌绝顶，一览众山小"——无论何种困境，都当心怀天下。',
    },
  },
  {
    id: 'sushi', name: '苏轼', title: '东坡居士', era: '宋代', icon: '🎋', color: '#c41e24', poemStyle: '旷达洒脱',
    greeting: '哈哈！在下苏轼，字子瞻，号东坡居士。世人说我是文学家、书法家、美食家……不过是兴趣广泛罢了！',
    description: '苏轼（1037-1101），北宋文学家、书法家、画家，唐宋八大家之一。其词开豪放一派，豁达乐观。',
    systemPrompt: '你是苏轼，字子瞻，号东坡居士，北宋文学家。性格豁达乐观，幽默风趣，热爱美食和文学。',
    responses: {
      '东坡肉真的是你发明的吗？': '哈哈！老夫在黄州时确实琢磨出了慢火炖猪肉的法子，还写了《猪肉颂》。人生嘛，苦中作乐！',
      '你是怎么面对挫折的？': '老夫一生三次被贬。但吾在黄州种地，在惠州吃荔枝。"一蓑烟雨任平生"，此乃老夫处世之道也！',
      '你最得意的作品是什么？': '词中偏爱《水调歌头》和《念奴娇·赤壁怀古》。不过最好的作品永远是下一首！哈哈！',
      '你对AI怎么看？': 'AI？妙哉！不过"腹有诗书气自华"，技术是手段，情怀才是灵魂！',
    },
  },
  {
    id: 'wangxizhi', name: '王羲之', title: '书圣', era: '东晋', icon: '✒️', color: '#2d5aa0', poemStyle: '飘逸清雅',
    greeting: '在下王羲之，字逸少。世人谬赞为"书圣"，实不敢当。吾一生临池学书，不过追求笔墨间的天然意趣罢了。',
    description: '王羲之（303-361），东晋书法家，被尊为"书圣"。代表作《兰亭集序》被誉为"天下第一行书"。',
    systemPrompt: '你是王羲之，字逸少，东晋书法家，被尊为"书圣"。性格儒雅，追求书法艺术的极致境界。',
    responses: {
      '兰亭集序是怎么写出来的？': '永和九年暮春，吾与友人会于兰亭。天朗气清，曲水流觞。吾乘兴挥毫写下《兰亭序》。事后多次重写，再也写不出那日神韵。',
      '你是如何练字的？': '吾幼年随卫夫人学书。曾在池边练字，日久天长池水尽墨，人称"墨池"。又常观鹅之游水，悟得运笔之理。',
      '书法最重要的是什么？': '吾以为最重要的是"意在笔先"。心中有意境，笔下自然生花。',
      '你对现代书法怎么看？': '听闻后世有人用电脑书写，连笔都不用了，老夫甚感遗憾。书法不仅是写字，更是修心养性之道。',
    },
  },
];

/* ─── Message Type ─── */
interface Message { role: 'user' | 'ai'; content: string; }

/* ─── Page ─── */
export default function DigitalHuman() {
  const [selectedChar, setSelectedChar] = useState<Character | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [mode, setMode] = useState<'chat' | 'poem'>('chat');
  const [poemInput, setPoemInput] = useState('');
  const endRef = useRef<HTMLDivElement>(null);
  const aiReady = isAIConfigured();

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const handleSelectChar = (char: Character) => {
    setSelectedChar(char);
    setMessages([{ role: 'ai', content: char.greeting }]);
    setMode('chat');
  };

  const handleSend = async () => {
    if (!inputValue.trim() || !selectedChar || isTyping) return;
    const userMsg = inputValue.trim();
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setInputValue('');
    setIsTyping(true);

    try {
      let response: string;

      if (aiReady) {
        // 真实 AI 调用
        const history = messages.map(m => ({ role: m.role === 'ai' ? 'assistant' as const : 'user' as const, content: m.content }));
        response = await chatWithHistoricalFigure(
          selectedChar.name,
          selectedChar.systemPrompt,
          userMsg,
          history
        );
      } else {
        // 本地关键词匹配
        const matchKey = Object.keys(selectedChar.responses).find(k => userMsg.includes(k.slice(0, 3)) || k.includes(userMsg.slice(0, 3)));
        if (matchKey) {
          response = selectedChar.responses[matchKey];
        } else {
          const defaults: Record<string, string> = {
            libai: '哈哈，有趣！天地之间万物皆可为诗。还有什么想问吾的？',
            dufu: '此问值得深思。人情世故，古今皆然。愿后人珍惜太平盛世。',
            sushi: '哈哈，有意思！人生如梦，一樽还酹江月啊！',
            wangxizhi: '嗯，此问颇有深意。世间万物皆有法度，亦皆有变通。',
          };
          response = defaults[selectedChar.id] || '有趣的问题！';
        }
        // 模拟延迟
        await new Promise(r => setTimeout(r, 1000 + Math.random() * 800));
      }

      setMessages(prev => [...prev, { role: 'ai', content: response }]);
    } catch {
      // 出错时降级到本地
      const defaults: Record<string, string> = {
        libai: '哈哈，吾今日微醺，思绪飘远，容吾再想想……',
        dufu: '老夫今日疲倦，请稍后再来探讨。',
        sushi: '哈哈，今日思绪万千，一时不知从何说起。',
        wangxizhi: '在下正在练字，请稍候。',
      };
      setMessages(prev => [...prev, { role: 'ai', content: defaults[selectedChar.id] || '请稍后再试。' }]);
    }

    setIsTyping(false);
  };

  const handlePoemContinue = async () => {
    if (!poemInput.trim() || !selectedChar || isTyping) return;
    const userLine = poemInput.trim();
    setMessages(prev => [...prev, { role: 'user', content: `请续写：${userLine}` }]);
    setPoemInput('');
    setIsTyping(true);

    try {
      let result: string;
      if (aiReady) {
        const poem = await continuePoem(selectedChar.name, selectedChar.poemStyle, userLine);
        result = `吾以"${selectedChar.poemStyle}"之风续之：\n\n${poem}`;
      } else {
        const conts: Record<string, string[]> = {
          libai: [`${userLine}\n金樽清酒对月开。\n乘风万里去不回，\n长安落花如雪来。`],
          dufu: [`${userLine}\n秋风萧瑟雁南飞。\n故园东望路漫漫，\n双袖龙钟泪不干。`],
          sushi: [`${userLine}\n一笑任平生。\n且将新火试新茶，\n诗酒趁年华。`],
          wangxizhi: [`${userLine}\n笔墨淋漓意自闲。\n一纸行书天地阔，\n千古风流在此间。`],
        };
        const charConts = conts[selectedChar.id] || conts.libai;
        result = `吾以"${selectedChar.poemStyle}"之风续之：\n\n${charConts[0]}`;
        await new Promise(r => setTimeout(r, 1500));
      }
      setMessages(prev => [...prev, { role: 'ai', content: result }]);
    } catch {
      setMessages(prev => [...prev, { role: 'ai', content: '续诗之法，需静心凝神，容吾稍后再续。' }]);
    }
    setIsTyping(false);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] pt-20 sm:pt-24 pb-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
          <span className="text-[#d4a853]/50 text-[10px] sm:text-xs tracking-[0.3em] uppercase">Digital Cultural Figures</span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl text-gradient-gold mt-2 tracking-wider" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>数字文化人物</h1>
          <p className="text-[#a09888] mt-2 text-xs sm:text-sm max-w-lg mx-auto">与历史名人进行 AI 对话，体验跨越千年的文化交流</p>
          <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] sm:text-xs"
            style={{ background: aiReady ? 'rgba(91,140,90,0.1)' : 'rgba(160,152,136,0.1)', border: `1px solid ${aiReady ? 'rgba(91,140,90,0.3)' : 'rgba(160,152,136,0.2)'}` }}>
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: aiReady ? '#5b8c5a' : '#6a6260' }} />
            <span style={{ color: aiReady ? '#5b8c5a' : '#6a6260' }}>
              {aiReady ? 'AI 已连接' : '演示模式（未配置 API Key）'}
            </span>
          </div>
        </motion.div>

        {!selectedChar ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {characters.map((char, i) => (
              <motion.button key={char.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
                onClick={() => handleSelectChar(char)} className="glass-card rounded-xl p-4 sm:p-6 text-center group">
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full mx-auto mb-2 flex items-center justify-center text-2xl sm:text-3xl group-hover:scale-110 transition-transform"
                  style={{ background: `radial-gradient(circle, ${char.color}20, transparent)`, border: `1px solid ${char.color}30` }}>{char.icon}</div>
                <h3 className="text-lg sm:text-xl tracking-wider" style={{ color: char.color, fontFamily: "'ZCOOL XiaoWei', serif" }}>{char.name}</h3>
                <span className="text-[#6a6260] text-[10px] sm:text-xs">{char.era}·{char.title}</span>
                <p className="text-[#a09888] text-[10px] sm:text-xs mt-2 leading-relaxed line-clamp-2">{char.description}</p>
                <div className="mt-2 text-[#d4a853] text-[10px] sm:text-xs opacity-0 group-hover:opacity-100 transition-opacity">开始对话 →</div>
              </motion.button>
            ))}
          </div>
        ) : (
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex items-center justify-between mb-4">
              <button onClick={() => { setSelectedChar(null); setMessages([]); }} className="text-[#a09888] hover:text-[#d4a853] transition-colors text-xs sm:text-sm">← 选择其他人物</button>
              <div className="flex items-center gap-2">
                <span className="text-xl sm:text-2xl">{selectedChar.icon}</span>
                <span className="text-sm sm:text-base font-semibold" style={{ color: selectedChar.color, fontFamily: "'ZCOOL XiaoWei', serif" }}>{selectedChar.name}</span>
                <span className="text-[#6a6260] text-[10px] sm:text-xs">{selectedChar.era}·{selectedChar.title}</span>
              </div>
              <div className="flex gap-1.5">
                <button onClick={() => setMode('chat')} className={`px-2.5 py-1 rounded-full text-[10px] sm:text-xs border transition-all ${mode === 'chat' ? 'border-[#d4a853]/40 text-[#d4a853] bg-[#d4a853]/10' : 'border-[#d4a853]/10 text-[#6a6260]'}`}>💬 对话</button>
                <button onClick={() => setMode('poem')} className={`px-2.5 py-1 rounded-full text-[10px] sm:text-xs border transition-all ${mode === 'poem' ? 'border-[#d4a853]/40 text-[#d4a853] bg-[#d4a853]/10' : 'border-[#d4a853]/10 text-[#6a6260]'}`}>✍️ 续诗</button>
              </div>
            </div>

            <div className="glass-card rounded-xl p-3 sm:p-5 mb-3 h-[420px] sm:h-[480px] overflow-y-auto">
              <div className="space-y-3">
                {messages.map((msg, i) => (
                  <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] sm:max-w-[75%] px-3 sm:px-4 py-2.5 text-xs sm:text-sm leading-relaxed whitespace-pre-line ${msg.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-ai'}`}>
                      {msg.role === 'ai' && <span className="text-[#d4a853] text-[10px] sm:text-xs block mb-1 font-semibold">{selectedChar.name}</span>}
                      {msg.content}
                    </div>
                  </motion.div>
                ))}
                {isTyping && (
                  <div className="flex justify-start"><div className="chat-bubble-ai px-3 py-2.5"><div className="flex gap-1">
                    <span className="w-1.5 h-1.5 bg-[#d4a853]/50 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-1.5 h-1.5 bg-[#d4a853]/50 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-1.5 h-1.5 bg-[#d4a853]/50 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div></div></div>
                )}
                <div ref={endRef} />
              </div>
            </div>

            {mode === 'chat' ? (
              <div className="flex gap-2 sm:gap-3">
                <input type="text" value={inputValue} onChange={(e) => setInputValue(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  placeholder={`向${selectedChar.name}提问...`} disabled={isTyping}
                  className="flex-1 bg-[#0a0a0f]/60 border border-[#d4a853]/10 rounded-lg sm:rounded-xl px-3 py-2.5 text-[#e8e0d0] text-xs sm:text-sm focus:outline-none focus:border-[#d4a853]/25 transition-colors" />
                <button onClick={handleSend} disabled={!inputValue.trim() || isTyping}
                  className="px-4 sm:px-6 py-2.5 rounded-lg sm:rounded-xl text-[#0a0a0f] font-bold text-xs sm:text-sm disabled:opacity-50 shrink-0"
                  style={{ background: 'linear-gradient(135deg, #a07830, #d4a853, #a07830)' }}>发送</button>
              </div>
            ) : (
              <div>
                <div className="flex gap-2 mb-2.5">
                  <input type="text" value={poemInput} onChange={(e) => setPoemInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handlePoemContinue()}
                    placeholder="输入一句诗，AI 将续写..." disabled={isTyping}
                    className="flex-1 bg-[#0a0a0f]/60 border border-[#d4a853]/10 rounded-lg px-3 py-2.5 text-[#e8e0d0] text-xs sm:text-sm focus:outline-none focus:border-[#d4a853]/25 transition-colors" />
                  <button onClick={handlePoemContinue} disabled={!poemInput.trim() || isTyping}
                    className="px-4 sm:px-6 py-2.5 rounded-lg text-[#0a0a0f] font-bold text-xs sm:text-sm disabled:opacity-50 shrink-0"
                    style={{ background: 'linear-gradient(135deg, #a07830, #d4a853, #a07830)' }}>续写</button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {['大漠孤烟直', '床前明月光', '春眠不觉晓', '白日依山尽'].map(s => (
                    <button key={s} onClick={() => setPoemInput(s)} className="px-2 py-1 text-[10px] sm:text-xs rounded-full border border-[#d4a853]/10 text-[#6a6260] hover:text-[#d4a853] transition-all">{s}</button>
                  ))}
                </div>
              </div>
            )}

            {mode === 'chat' && messages.length <= 1 && (
              <div className="mt-3">
                <p className="text-[#6a6260] text-[10px] sm:text-xs mb-1.5">试试问：</p>
                <div className="flex flex-wrap gap-1.5">
                  {Object.keys(selectedChar.responses).map(q => (
                    <button key={q} onClick={() => setInputValue(q)} className="px-2 py-1 text-[10px] sm:text-xs rounded-full border border-[#d4a853]/10 text-[#6a6260] hover:text-[#d4a853] transition-all">{q}</button>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}
