import { Link } from 'react-router-dom';

const links = [
  { to: '/create', label: 'AI 国风创作' },
  { to: '/heritage', label: '非遗 AI 工坊' },
  { to: '/digital-human', label: '数字文化人物' },
  { to: '/gallery', label: '文化长廊' },
];

export default function Footer() {
  return (
    <footer className="relative mt-16 border-t border-[#d4a853]/10 bg-[#0a0a0f]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-2xl">🏯</span>
              <span
                className="text-lg font-bold tracking-wider"
                style={{
                  fontFamily: "'ZCOOL XiaoWei', serif",
                  background: 'linear-gradient(135deg, #d4a853, #f0d78c)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                华夏灵境
              </span>
            </div>
            <p className="text-[#6a6260] text-xs sm:text-sm leading-relaxed max-w-xs">
              AI驱动的中国传统文化数字创意平台，融合人工智能与中华文化之美。
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-[#d4a853] text-xs font-semibold mb-3 tracking-widest uppercase">探索</h4>
            <div className="flex flex-col gap-1.5">
              {links.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="text-[#6a6260] text-xs sm:text-sm hover:text-[#d4a853] transition-colors"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          {/* About */}
          <div>
            <h4 className="text-[#d4a853] text-xs font-semibold mb-3 tracking-widest uppercase">关于项目</h4>
            <div className="flex flex-col gap-1.5 text-[#6a6260] text-xs sm:text-sm">
              <span>响应"数字中国"战略</span>
              <span>推动文化数字化传播</span>
              <span>AI + 文化融合创新</span>
            </div>
          </div>

          {/* Tech */}
          <div>
            <h4 className="text-[#d4a853] text-xs font-semibold mb-3 tracking-widest uppercase">技术栈</h4>
            <div className="flex flex-col gap-1.5 text-[#6a6260] text-xs sm:text-sm">
              <span>React + TypeScript</span>
              <span>Framer Motion 动画</span>
              <span>Canvas 生成艺术</span>
            </div>
          </div>
        </div>

        <div className="section-divider mt-10 mb-6" />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-[#6a6260] text-[10px] sm:text-xs">
          <span>© 2025 华夏灵境 · AI驱动的中国传统文化数字创意平台</span>
          <span>文化强国 · 数字中国 · AI+</span>
        </div>
      </div>
    </footer>
  );
}
