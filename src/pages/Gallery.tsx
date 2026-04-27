import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';

/* ─── Dynasty Data ─── */
interface DynastyItem {
  title: string; period: string; icon: string; color: string;
  description: string;
  categories: { name: string; icon: string; items: string[] }[];
  poem: string; poemAuthor: string;
}

const dynasties: DynastyItem[] = [
  {
    title: '秦汉', period: '前221年 - 220年', icon: '🏯', color: '#c41e24',
    description: '秦统一六国，建立中央集权制度。汉代开辟丝绸之路，书法、建筑、冶炼技术都取得重大突破。',
    categories: [
      { name: '建筑', icon: '🏛️', items: ['万里长城', '阿房宫', '未央宫', '秦始皇陵'] },
      { name: '科技', icon: '⚙️', items: ['造纸术萌芽', '地动仪', '浑天仪', '指南针雏形'] },
      { name: '文化', icon: '📜', items: ['小篆统一文字', '汉赋兴盛', '隶书成熟', '儒学独尊'] },
      { name: '文物', icon: '🏺', items: ['兵马俑', '金缕玉衣', '马踏飞燕', '长信宫灯'] },
    ],
    poem: '大风起兮云飞扬，\n威加海内兮归故乡，\n安得猛士兮守四方。', poemAuthor: '刘邦《大风歌》',
  },
  {
    title: '魏晋南北朝', period: '220年 - 589年', icon: '🎋', color: '#5b8c5a',
    description: '魏晋风度，文人崇尚自然与个性。书法艺术达到巅峰，佛教艺术传入，石窟艺术开始兴盛。',
    categories: [
      { name: '艺术', icon: '🎨', items: ['王羲之书法', '顾恺之绘画', '龙门石窟', '敦煌莫高窟始建'] },
      { name: '文学', icon: '📖', items: ['建安文学', '陶渊明田园诗', '《世说新语》', '骈文兴盛'] },
      { name: '思想', icon: '💭', items: ['魏晋玄学', '佛教传入', '道教发展', '儒释道融合'] },
      { name: '科技', icon: '⚙️', items: ['祖冲之圆周率', '《齐民要术》', '炼钢技术进步', '青瓷烧制'] },
    ],
    poem: '采菊东篱下，\n悠然见南山。\n山气日夕佳，\n飞鸟相与还。', poemAuthor: '陶渊明《饮酒》',
  },
  {
    title: '隋唐', period: '581年 - 907年', icon: '🌅', color: '#d4a853',
    description: '大唐盛世，万国来朝。唐诗是中国文学最璀璨的明珠，书法、绘画、音乐都达到前所未有的高度。',
    categories: [
      { name: '诗词', icon: '📝', items: ['李白浪漫主义', '杜甫现实主义', '王维山水田园', '白居易新乐府'] },
      { name: '艺术', icon: '🎨', items: ['颜真卿书法', '吴道子绘画', '唐三彩', '敦煌壁画鼎盛'] },
      { name: '建筑', icon: '🏛️', items: ['大明宫', '大雁塔', '南禅寺', '小雁塔'] },
      { name: '文化', icon: '🌏', items: ['丝绸之路繁荣', '遣唐使交流', '科举制度', '佛教宗派'] },
    ],
    poem: '君不见黄河之水天上来，\n奔流到海不复回。\n君不见高堂明镜悲白发，\n朝如青丝暮成雪。', poemAuthor: '李白《将进酒》',
  },
  {
    title: '宋元', period: '960年 - 1368年', icon: '🏔️', color: '#2d5aa0',
    description: '宋代文化达到封建社会巅峰。宋词与唐诗并称双绝，活字印刷、指南针、火药在宋代成熟。',
    categories: [
      { name: '文学', icon: '📖', items: ['苏轼豪放词', '李清照婉约词', '关汉卿杂剧', '《水浒传》成书'] },
      { name: '艺术', icon: '🎨', items: ['《清明上河图》', '宋瓷巅峰', '文人画兴起', '赵孟頫书画'] },
      { name: '科技', icon: '⚙️', items: ['活字印刷术', '指南针应用', '火药武器', '《梦溪笔谈》'] },
      { name: '文化', icon: '🎭', items: ['理学思想', '书院制度', '茶道文化', '元曲兴盛'] },
    ],
    poem: '大江东去，浪淘尽，\n千古风流人物。\n故垒西边，人道是，\n三国周郎赤壁。', poemAuthor: '苏轼《念奴娇》',
  },
  {
    title: '明清', period: '1368年 - 1912年', icon: '🏮', color: '#c41e24',
    description: '传统文化集大成时期。《红楼梦》被誉为古典文学巅峰，瓷器、家具、园林工艺达到极高水平。',
    categories: [
      { name: '文学', icon: '📖', items: ['《红楼梦》', '《西游记》', '《三国演义》', '《水浒传》'] },
      { name: '艺术', icon: '🎨', items: ['青花瓷鼎盛', '明式家具', '苏州园林', '京剧形成'] },
      { name: '建筑', icon: '🏛️', items: ['紫禁城', '天坛', '圆明园', '颐和园'] },
      { name: '文化', icon: '🌏', items: ['郑和下西洋', '考据学兴起', '西学东渐', '康乾盛世'] },
    ],
    poem: '满纸荒唐言，\n一把辛酸泪。\n都云作者痴，\n谁解其中味。', poemAuthor: '曹雪芹《红楼梦》',
  },
  {
    title: '近现代', period: '1912年 - 至今', icon: '🚀', color: '#d4a853',
    description: '传统文化在现代化进程中不断创新。数字化技术让文化遗产焕发新生，AI技术开辟文化传播新路径。',
    categories: [
      { name: '文化传承', icon: '📱', items: ['非遗数字化', '国潮兴起', '文创产业', '文化IP打造'] },
      { name: '科技创新', icon: '🤖', items: ['AI文化创作', 'VR/AR体验', '数字博物馆', '元宇宙文化'] },
      { name: '文化影响', icon: '🌍', items: ['孔子学院', '影视出海', '游戏传播', '短视频输出'] },
      { name: '代表成就', icon: '🏆', items: ['故宫数字化', '敦煌数字展', '非遗AI保护', '国风数字艺术'] },
    ],
    poem: '数千年文化传承不绝，\n五千年文明薪火相继。\nAI赋能传统焕新生，\n华夏灵境绘新篇。', poemAuthor: '《华夏灵境·时代新声》',
  },
];

/* ─── Timeline Item ─── */
function TimelineItem({ dynasty, index }: { dynasty: DynastyItem; index: number }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });

  return (
    <div ref={ref} className="relative pl-8 sm:pl-12 lg:pl-0">
      {/* Timeline dot & line - mobile left, desktop center */}
      <div className="absolute left-0 sm:left-2 lg:left-1/2 top-6 lg:-translate-x-1/2 z-10 flex flex-col items-center">
        <motion.div
          initial={{ scale: 0 }} animate={inView ? { scale: 1 } : {}}
          transition={{ duration: 0.4, type: 'spring' }}
          className="w-3 h-3 sm:w-4 sm:h-4 rounded-full animate-pulse-glow"
          style={{ backgroundColor: dynasty.color + '40', border: `2px solid ${dynasty.color}` }}
        />
      </div>

      {/* Content card */}
      <motion.div
        initial={{ opacity: 0, y: 30 }} animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.7 }}
        className={`mb-10 sm:mb-14 lg:w-[45%] ${index % 2 === 0 ? 'lg:mr-auto lg:pr-8' : 'lg:ml-auto lg:pl-8'}`}
      >
        <div className="glass-card rounded-xl sm:rounded-2xl overflow-hidden" style={{ borderColor: dynasty.color + '20' }}>
          {/* Header */}
          <div className="p-4 sm:p-6" style={{ borderBottom: `1px solid ${dynasty.color}15` }}>
            <div className="flex items-center gap-3">
              <span className="text-2xl sm:text-3xl">{dynasty.icon}</span>
              <div>
                <h2 className="text-xl sm:text-2xl tracking-wider" style={{ color: dynasty.color, fontFamily: "'ZCOOL XiaoWei', serif" }}>{dynasty.title}</h2>
                <span className="text-[#6a6260] text-[10px] sm:text-xs tracking-wider">{dynasty.period}</span>
              </div>
            </div>
            <p className="text-[#a09888] text-xs sm:text-sm mt-3 leading-relaxed">{dynasty.description}</p>
          </div>

          {/* Categories */}
          <div className="p-4 sm:p-6">
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
              {dynasty.categories.map((cat, ci) => (
                <motion.div key={ci} initial={{ opacity: 0, y: 10 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ delay: 0.3 + ci * 0.08 }}
                  className="bg-[#0a0a0f]/30 rounded-lg p-2.5 sm:p-3">
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <span className="text-sm sm:text-base">{cat.icon}</span>
                    <h4 className="text-[10px] sm:text-xs font-semibold" style={{ color: dynasty.color }}>{cat.name}</h4>
                  </div>
                  <div className="space-y-0.5">
                    {cat.items.map((item, ii) => (
                      <span key={ii} className="text-[#6a6260] text-[10px] sm:text-xs block">· {item}</span>
                    ))}
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Poem */}
            <motion.div initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : {}} transition={{ delay: 0.7 }}
              className="mt-3 sm:mt-4 p-3 sm:p-4 rounded-lg text-center"
              style={{ backgroundColor: dynasty.color + '08', borderLeft: `2px solid ${dynasty.color}30` }}>
              <p className="text-[#e8e0d0] text-xs sm:text-sm leading-loose whitespace-pre-line tracking-wider" style={{ fontFamily: "'Noto Serif SC', serif" }}>{dynasty.poem}</p>
              <span className="text-[#6a6260] text-[10px] sm:text-xs mt-1.5 block">—— {dynasty.poemAuthor}</span>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

/* ─── Gallery Page ─── */
export default function Gallery() {
  return (
    <div className="min-h-screen bg-[#0a0a0f] pt-20 sm:pt-24 pb-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-10 sm:mb-14">
          <span className="text-[#d4a853]/50 text-[10px] sm:text-xs tracking-[0.3em] sm:tracking-[0.5em] uppercase">Cultural Gallery</span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl text-gradient-gold mt-2 tracking-wider" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>文化长廊</h1>
          <p className="text-[#a09888] mt-2 sm:mt-3 text-xs sm:text-sm max-w-lg mx-auto">沉浸式时间轴展示中华文明五千年的辉煌历程</p>

          {/* Quick nav */}
          <div className="flex flex-wrap justify-center gap-2 sm:gap-3 mt-6 sm:mt-8">
            {dynasties.map((d) => (
              <button key={d.title} onClick={() => document.getElementById(`dynasty-${d.title}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
                className="px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full text-[10px] sm:text-xs border transition-all hover:scale-105"
                style={{ borderColor: d.color + '30', color: d.color, backgroundColor: d.color + '08' }}>
                {d.icon} {d.title}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Timeline */}
        <div className="relative">
          {/* Timeline line */}
          <div className="absolute left-1 sm:left-2.5 lg:left-1/2 top-0 bottom-0 w-px -translate-x-1/2"
            style={{ background: 'linear-gradient(180deg, transparent, #d4a85340, #d4a85340, transparent)' }} />

          {dynasties.map((dynasty, i) => (
            <div key={dynasty.title} id={`dynasty-${dynasty.title}`}>
              <TimelineItem dynasty={dynasty} index={i} />
            </div>
          ))}
        </div>

        {/* Ending */}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center py-12 sm:py-16">
          <div className="section-divider mb-8 sm:mb-10" />
          <h2 className="text-2xl sm:text-3xl lg:text-4xl text-gradient-gold tracking-wider mb-3 sm:mb-4" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>
            文明传承 · 生生不息
          </h2>
          <p className="text-[#a09888] text-xs sm:text-sm max-w-lg mx-auto leading-relaxed">
            从秦汉的雄浑壮阔到唐宋的文采风流，从明清的匠心独运到现代的科技创新，中华文明始终保持着强大的生命力。
          </p>
          <div className="mt-6 sm:mt-8">
            <a href="/create" className="inline-block px-6 sm:px-8 py-2.5 sm:py-3 rounded-full text-xs sm:text-sm font-bold tracking-wider transition-all hover:shadow-[0_0_25px_rgba(212,168,83,0.25)]"
              style={{ background: 'linear-gradient(135deg, #a07830, #d4a853, #a07830)', color: '#0a0a0f' }}>
              ✦ 开始创作
            </a>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
