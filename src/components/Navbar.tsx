import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const navItems = [
  { path: '/', label: '首页', icon: '🏯' },
  { path: '/create', label: 'AI创作', icon: '🎨' },
  { path: '/heritage', label: '非遗工坊', icon: '✂️' },
  { path: '/digital-human', label: '数字人物', icon: '👤' },
  { path: '/gallery', label: '文化长廊', icon: '📜' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    window.scrollTo(0, 0);
  }, [location]);

  return (
    <>
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled
            ? 'bg-[#0a0a0f]/95 backdrop-blur-xl border-b border-[#d4a853]/10 shadow-lg shadow-black/30'
            : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14 sm:h-16 lg:h-18">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 sm:gap-3 group shrink-0">
              <span className="text-xl sm:text-2xl lg:text-3xl">🏯</span>
              <div className="flex flex-col">
                <span
                  className="text-base sm:text-lg lg:text-xl font-bold tracking-wider"
                  style={{
                    fontFamily: "'ZCOOL XiaoWei', 'STKaiti', serif",
                    background: 'linear-gradient(135deg, #d4a853, #f0d78c)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}
                >
                  华夏灵境
                </span>
                <span className="text-[9px] sm:text-[10px] text-[#6a6260] tracking-[0.15em] hidden sm:block">
                  HUAXIA SPIRIT REALM
                </span>
              </div>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden lg:flex items-center gap-0.5">
              {navItems.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`relative px-3 xl:px-4 py-2 rounded-lg text-sm transition-colors duration-300 whitespace-nowrap ${
                      isActive ? 'text-[#d4a853]' : 'text-[#a09888] hover:text-[#e8e0d0]'
                    }`}
                  >
                    {item.icon} {item.label}
                    {isActive && (
                      <motion.div
                        layoutId="navbar-indicator"
                        className="absolute bottom-0 left-2 right-2 h-[2px] rounded-full"
                        style={{ background: 'linear-gradient(90deg, #d4a853, #f0d78c)' }}
                        transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                      />
                    )}
                  </Link>
                );
              })}
            </div>

            {/* Mobile Toggle */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 text-[#a09888] hover:text-[#d4a853] transition-colors"
              aria-label="Toggle menu"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                {mobileOpen ? (
                  <path d="M18 6L6 18M6 6l12 12" />
                ) : (
                  <>
                    <line x1="3" y1="6" x2="21" y2="6" />
                    <line x1="3" y1="12" x2="21" y2="12" />
                    <line x1="3" y1="18" x2="21" y2="18" />
                  </>
                )}
              </svg>
            </button>
          </div>
        </div>
      </motion.nav>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/50 lg:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="fixed top-14 sm:top-16 inset-x-0 z-50 lg:hidden"
            >
              <div className="mx-3 mt-1 bg-[#0a0a0f]/98 backdrop-blur-xl border border-[#d4a853]/10 rounded-2xl overflow-hidden shadow-2xl shadow-black/40">
                <div className="py-2">
                  {navItems.map((item, i) => (
                    <motion.div
                      key={item.path}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.04 }}
                    >
                      <Link
                        to={item.path}
                        className={`flex items-center gap-3 px-5 py-3 text-sm transition-colors ${
                          location.pathname === item.path
                            ? 'text-[#d4a853] bg-[#d4a853]/5'
                            : 'text-[#a09888] hover:text-[#e8e0d0] hover:bg-white/[0.03]'
                        }`}
                      >
                        <span className="text-base">{item.icon}</span>
                        {item.label}
                      </Link>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
