import { useEffect, useRef, useState, useCallback } from "react";
import { ChevronDown, Share2, RotateCcw, Menu, X } from "lucide-react";

// ─────────────────────────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────────────────────────
const FD = "'Playfair Display', Georgia, serif";
const FB = "'Source Serif 4', Georgia, serif";
const FM = "'Space Mono', monospace";

const u = (id: string, w = 1440, h = 900) =>
  `https://images.unsplash.com/${id}?w=${w}&h=${h}&fit=crop&auto=format`;

const IMG = {
  hero:         u("photo-1751842838221-e742d9be3093"),
  colonial:     u("photo-1781317324746-448e1b42f402"),
  sunTrees:     u("photo-1588406320565-9fa6d9901d1d"),
  mountains:    u("photo-1743485753924-9d75bcea185a"),
  tunnel:       u("photo-1677959594853-5a819cdfcb31"),
  revolution:   u("photo-1722268383700-c75fb07f0b8e"),
  streetVendor: u("photo-1599558436829-507df9ceba91"),
  cityNight:    u("photo-1766066826243-4d602996f81a"),
  youngCouple:  u("photo-1765474604988-4fc3fa14f46b"),
  students:     u("photo-1710153793328-4b427d6b2444"),
};

const NAV = [
  { id: "s1", label: "Mở đầu" },
  { id: "s2", label: "Thuộc địa" },
  { id: "s3", label: "Tìm đường" },
  { id: "s4", label: "Ra đời Đảng" },
  { id: "s5", label: "1930–1945" },
  { id: "s6", label: "CMT8 1945" },
  { id: "s7", label: "Đổi mới 1986" },
  { id: "s8", label: "Gen Z" },
  { id: "s9", label: "Kết" },
];

// ─────────────────────────────────────────────────────────────────
// Hooks
// ─────────────────────────────────────────────────────────────────
function useScrollReveal(threshold = 0.18) {
  const ref = useRef<HTMLDivElement>(null);
  const [v, setV] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setV(true); }, { threshold });
    obs.observe(el); return () => obs.disconnect();
  }, [threshold]);
  return { ref, visible: v };
}

function useScrollRatio() {
  const ref = useRef<HTMLDivElement>(null);
  const [ratio, setRatio] = useState(0);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => setRatio(e.intersectionRatio),
      { threshold: Array.from({ length: 21 }, (_, i) => i * 0.05) }
    );
    obs.observe(el); return () => obs.disconnect();
  }, []);
  return { ref, ratio };
}

function useScrollProgress() {
  const [p, setP] = useState(0);
  useEffect(() => {
    const fn = () => {
      const { scrollTop, scrollHeight, clientHeight } = document.documentElement;
      setP(scrollTop / (scrollHeight - clientHeight));
    };
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);
  return p;
}

function useActiveSection() {
  const [active, setActive] = useState("s1");
  useEffect(() => {
    const fn = () => {
      const t = window.innerHeight * 0.4;
      for (let i = NAV.length - 1; i >= 0; i--) {
        const el = document.getElementById(NAV[i].id);
        if (el && el.getBoundingClientRect().top <= t) { setActive(NAV[i].id); return; }
      }
      setActive("s1");
    };
    window.addEventListener("scroll", fn, { passive: true }); fn();
    return () => window.removeEventListener("scroll", fn);
  }, []);
  return active;
}

function useParallax(speed = 0.25) {
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const fn = () => { const r = el.parentElement?.getBoundingClientRect(); if (r) el.style.transform = `translateY(${-r.top * speed}px)`; };
    window.addEventListener("scroll", fn, { passive: true }); return () => window.removeEventListener("scroll", fn);
  }, [speed]);
  return ref;
}

function useHeroFade() {
  const [o, setO] = useState(1);
  useEffect(() => {
    const fn = () => setO(Math.max(0, 1 - window.scrollY / (window.innerHeight * 0.52)));
    window.addEventListener("scroll", fn, { passive: true }); return () => window.removeEventListener("scroll", fn);
  }, []);
  return o;
}

function useNavBg() {
  const [s, setS] = useState(false);
  useEffect(() => {
    const fn = () => setS(window.scrollY > window.innerHeight * 0.72);
    window.addEventListener("scroll", fn, { passive: true }); return () => window.removeEventListener("scroll", fn);
  }, []);
  return s;
}

// ─────────────────────────────────────────────────────────────────
// Noise textures
// ─────────────────────────────────────────────────────────────────
const NOISE = `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;
const NOISE512 = `url("data:image/svg+xml,%3Csvg viewBox='0 0 512 512' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.62' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;

// ─────────────────────────────────────────────────────────────────
// Global UI atoms
// ─────────────────────────────────────────────────────────────────
const Grain = () => (
  <div className="pointer-events-none fixed inset-0 z-[60] opacity-[0.034]"
    style={{ backgroundImage: NOISE, backgroundSize: "200px 200px" }} />
);

const ProgBar = ({ p }: { p: number }) => (
  <div className="fixed top-0 left-0 right-0 z-[80] h-[2px]">
    <div className="h-full bg-red-700 origin-left transition-none" style={{ transform: `scaleX(${p})` }} />
  </div>
);

// Cinematic text atoms
const ImgTag = ({ label }: { label: string }) => (
  <span className="text-[10px] tracking-[0.34em] uppercase text-red-600 mb-5 block" style={{ fontFamily: FM }}>
    {label}
  </span>
);

const Hed = ({ size = "h2", children, className = "" }: {
  size?: "h1"|"h2"|"xl"|"xxl"|"xxxl"; children: React.ReactNode; className?: string;
}) => {
  const sz = {
    h1: "text-[clamp(40px,5.5vw,76px)]", h2: "text-[clamp(24px,2.85vw,42px)]",
    xl: "text-[clamp(30px,4vw,58px)]", xxl: "text-[clamp(46px,6.8vw,92px)]",
    xxxl: "text-[clamp(32px,4.8vw,68px)]",
  }[size];
  return <p className={`${sz} leading-[1.12] font-bold text-white ${className}`} style={{ fontFamily: FD }}>{children}</p>;
};

const ImgBody = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <p className={`text-[17px] text-white/55 leading-[1.95] ${className}`} style={{ fontFamily: FB }}>{children}</p>
);

const ImgCap = ({ children }: { children: React.ReactNode }) => (
  <p className="text-[12px] tracking-[0.28em] uppercase text-white/34 mt-4" style={{ fontFamily: FM }}>{children}</p>
);

const ImgRule = ({ mx }: { mx?: boolean }) => (
  <div className={`w-10 h-px bg-red-800/58 my-7 ${mx ? "mx-auto" : ""}`} />
);

const DiamondRule = () => (
  <div className="flex items-center gap-5 justify-center">
    <div className="h-px w-20 bg-gradient-to-r from-transparent to-red-800/42" />
    <div className="w-1.5 h-1.5 bg-red-700 rotate-45" />
    <div className="h-px w-20 bg-gradient-to-l from-transparent to-red-800/42" />
  </div>
);

// ─────────────────────────────────────────────────────────────────
// Academic Block system
// ─────────────────────────────────────────────────────────────────

// Wrapper
function AcadBlock({ title, children }: { title: string; children: React.ReactNode }) {
  const { ref, visible } = useScrollReveal(0.1);
  return (
    <div className="py-20 px-[clamp(36px,7vw,140px)]" style={{ background: "#0e0b09" }}>
      <div ref={ref} className={`max-w-5xl mx-auto transition-all duration-1000 ease-out ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
        {/* label */}
        <div className="flex items-center gap-3 mb-10">
          <div className="w-1 h-1 bg-red-600 rotate-45 shrink-0" />
          <span className="text-[9px] tracking-[0.35em] uppercase text-red-600/75" style={{ fontFamily: FM }}>
            Nội dung học thuật
          </span>
          <div className="h-px bg-red-800/18 flex-1 max-w-[80px]" />
        </div>
        {/* title */}
        <h3 className="text-[clamp(20px,2.3vw,30px)] font-bold text-white/85 mb-3" style={{ fontFamily: FD }}>
          {title}
        </h3>
        <div className="w-10 h-px bg-red-800/38 mb-10" />
        {children}
      </div>
    </div>
  );
}

// Sub-heading within academic block
const ASub = ({ children }: { children: React.ReactNode }) => (
  <h4 className="text-[clamp(14px,1.6vw,19px)] font-bold mt-10 mb-4 first:mt-0"
    style={{ fontFamily: FD, color: "rgba(220,60,60,0.75)" }}>
    {children}
  </h4>
);

// Body text within academic block
const ABody = ({ children }: { children: React.ReactNode }) => (
  <p className="text-[15px] text-white/52 leading-[1.88]" style={{ fontFamily: FB }}>
    {children}
  </p>
);

// Bullet list
const ABullets = ({ items }: { items: string[] }) => (
  <ul className="mt-5 space-y-[10px]">
    {items.map((item, i) => (
      <li key={i} className="flex items-start gap-4">
        <span className="shrink-0 mt-[5px] w-[5px] h-[5px] bg-red-700/55 rotate-45 inline-block" />
        <span className="text-[15px] text-white/52 leading-[1.82]" style={{ fontFamily: FB }}>{item}</span>
      </li>
    ))}
  </ul>
);

// Timeline entries
const ATimeline = ({ entries }: { entries: { period: string; lines: string[] }[] }) => (
  <div className="mt-6 space-y-0 border-l border-red-800/22 pl-8">
    {entries.map((e, i) => (
      <div key={i} className={`relative pb-8 ${i === entries.length - 1 ? "pb-0" : ""}`}>
        <div className="absolute -left-[37px] top-[6px] w-2 h-2 border border-red-700/55 rotate-45 bg-[#0e0b09]" />
        <span className="text-[10px] tracking-[0.28em] uppercase text-red-600/70 mb-3 block" style={{ fontFamily: FM }}>
          {e.period}
        </span>
        {e.lines.map((line, j) => (
          <p key={j} className="text-[15px] text-white/50 leading-[1.82]" style={{ fontFamily: FB }}>{line}</p>
        ))}
      </div>
    ))}
  </div>
);

// Caption/note within academic block
const ACaption = ({ children }: { children: React.ReactNode }) => (
  <p className="text-[12px] tracking-[0.22em] uppercase text-white/32 mb-6" style={{ fontFamily: FM }}>
    {children}
  </p>
);

// Large quote within academic block
const AQuote = ({ children }: { children: React.ReactNode }) => (
  <div className="mt-10 border-l-2 border-red-700/52 pl-6 py-1">
    <p className="text-[clamp(16px,1.85vw,22px)] text-white/72 italic leading-[1.78]" style={{ fontFamily: FB }}>
      {children}
    </p>
  </div>
);

// Grid of bullet cards (original 4-bullet style kept for simpler sections)
const AGrid = ({ items }: { items: string[] }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-6">
    {items.map((item, i) => (
      <div key={i} className="flex items-start gap-5 p-5 border border-white/[0.055] hover:border-red-800/32 transition-colors duration-300 group">
        <span className="text-[10px] text-red-700/55 mt-0.5 shrink-0 tabular-nums" style={{ fontFamily: FM }}>0{i + 1}</span>
        <p className="text-[14px] text-white/50 leading-[1.76] group-hover:text-white/65 transition-colors duration-300" style={{ fontFamily: FB }}>{item}</p>
      </div>
    ))}
  </div>
);

// ─────────────────────────────────────────────────────────────────
// Navbar
// ─────────────────────────────────────────────────────────────────
function TopNav({ active, navBg }: { active: string; navBg: boolean }) {
  const [open, setOpen] = useState(false);
  const go = useCallback((id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setOpen(false);
  }, []);

  return (
    <>
      <header className={`fixed top-[2px] left-0 right-0 z-[55] h-[52px] px-8 flex items-center justify-between transition-all duration-500 ${
        navBg ? "bg-[#0c0a09]/92 backdrop-blur-md border-b border-white/[0.05]" : "bg-transparent"
      }`}>
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-1.5 h-1.5 bg-red-600 rotate-45" />
          <span className="text-[10px] tracking-[0.24em] uppercase text-white/46" style={{ fontFamily: FM }}>
            Khoảnh Khắc Làm Nên Lịch Sử
          </span>
        </div>
        <nav className="hidden lg:flex items-center gap-[20px]">
          {NAV.map(({ id, label }) => (
            <button key={id} onClick={() => go(id)}
              className={`relative text-[9px] tracking-[0.22em] uppercase transition-all duration-300 pb-1 ${
                active === id ? "text-white/78" : "text-white/30 hover:text-white/55"
              }`} style={{ fontFamily: FM }}>
              {label}
              {active === id && <span className="absolute bottom-0 left-0 right-0 h-px bg-red-600" />}
            </button>
          ))}
        </nav>
        <button className="lg:hidden text-white/48 hover:text-white/75 transition-colors"
          onClick={() => setOpen(o => !o)}>
          {open ? <X size={18} strokeWidth={1.5} /> : <Menu size={18} strokeWidth={1.5} />}
        </button>
      </header>

      {open && (
        <div className="fixed top-[54px] left-0 right-0 z-[54] bg-[#0c0a09]/96 backdrop-blur-md border-b border-white/[0.05] lg:hidden">
          <div className="flex flex-col py-4">
            {NAV.map(({ id, label }) => (
              <button key={id} onClick={() => go(id)}
                className={`text-left px-8 py-3 text-[10px] tracking-[0.22em] uppercase transition-colors ${
                  active === id ? "text-white border-l-2 border-red-600 pl-7" : "text-white/38 hover:text-white/62"
                }`} style={{ fontFamily: FM }}>
                {label}
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

// ─────────────────────────────────────────────────────────────────
// Cinematic image frame
// ─────────────────────────────────────────────────────────────────
type Pos = "bl"|"bc"|"center";
const POS: Record<Pos, string> = {
  bl:     "absolute bottom-0 left-0 pb-[clamp(44px,6vh,92px)] pl-[clamp(36px,5.5vw,100px)] max-w-2xl",
  bc:     "absolute bottom-0 left-1/2 -translate-x-1/2 pb-[clamp(44px,6vh,92px)] text-center w-full px-8",
  center: "absolute inset-0 flex flex-col items-center justify-center text-center px-8",
};

function ImgFrame({ src, alt, filter, overlay = "bg-black/50", gradient, pos = "bl", children }: {
  src: string; alt: string; filter?: string; overlay?: string;
  gradient?: string; pos?: Pos; children: React.ReactNode;
}) {
  const { ref, visible } = useScrollReveal(0.18);
  return (
    <div className="relative h-screen overflow-hidden">
      <img src={src} alt={alt} className="absolute inset-0 w-full h-full object-cover"
        style={{ filter: filter ?? "brightness(0.55) saturate(0.62)" }} />
      {overlay && <div className={`absolute inset-0 ${overlay}`} />}
      {gradient && <div className="absolute inset-0 pointer-events-none" style={{ background: gradient }} />}
      <div ref={ref} className={`${POS[pos]} relative z-10 transition-all duration-1000 ease-out ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"}`}>
        {children}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────
// S1 — HERO
// ─────────────────────────────────────────────────────────────────
function S1() {
  const imgRef = useParallax(0.22);
  const { ref, visible } = useScrollReveal(0.05);
  const fade = useHeroFade();
  return (
    <section id="s1" className="relative h-screen flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0 overflow-hidden bg-stone-950">
        <img ref={imgRef} src={IMG.hero} alt="Dãy núi mờ sương"
          className="absolute inset-0 w-full h-full object-cover scale-110"
          style={{ filter: "brightness(0.43) saturate(0.54)" }} />
      </div>
      <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/44 to-[#0c0a09]" />

      <div ref={ref} className="relative z-10 text-center px-8 max-w-3xl mx-auto" style={{ opacity: fade }}>
        <div className="w-px h-16 mx-auto mb-10"
          style={{ background: "linear-gradient(to bottom,transparent,rgba(178,14,34,0.46),transparent)",
            animation: "gL 1.6s ease forwards", opacity: visible ? 1 : 0 }} />
        <Hed size="h1" className={`mb-9 tracking-tight transition-all duration-1000 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}>
          Từ bóng tối…
        </Hed>
        <div className={`space-y-[4px] transition-all duration-1000 delay-200 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}>
          {[
            ["Một dân tộc từng không có quyền lựa chọn.", "0.52"],
            ["Một lịch sử được viết bằng hy sinh.", "0.42"],
            ["Và những khoảnh khắc đã thay đổi tất cả.", "0.33"],
          ].map(([line, op]) => (
            <p key={line} className="text-[clamp(13px,1.36vw,18px)] tracking-[0.12em] leading-[2.1] italic"
              style={{ fontFamily: FB, color: `rgba(240,235,227,${op})` }}>{line}</p>
          ))}
        </div>
      </div>

      <div className="absolute bottom-9 left-1/2 -translate-x-1/2 text-white/24 animate-bounce" style={{ opacity: fade }}>
        <ChevronDown size={22} strokeWidth={1} />
      </div>
      <style>{`@keyframes gL{from{transform:scaleY(0);opacity:0}to{transform:scaleY(1);opacity:1}}`}</style>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────
// S2 — BÓNG TỐI THUỘC ĐỊA
// ─────────────────────────────────────────────────────────────────
function S2() {
  return (
    <section id="s2">
      <ImgFrame src={IMG.colonial} alt="Kiến trúc thực dân"
        filter="grayscale(1) brightness(0.42) contrast(1.1)" overlay=""
        gradient="linear-gradient(to top,rgba(12,10,9,0.95) 0%,rgba(0,0,0,0.22) 48%,rgba(12,10,9,0.5) 100%)"
        pos="center">
        <div className="max-w-2xl mx-auto">
          <ImgTag label="Bóng Tối Thuộc Địa" />
          <Hed size="h2" className="mb-7">Khi tự do chưa từng<br />là điều hiển nhiên</Hed>
          <ImgRule mx />
          <ImgBody>
            Dưới ách thống trị của thực dân,<br />
            nhân dân Việt Nam mất quyền làm chủ đất nước mình.<br />
            Độc lập, tự do trở thành khát vọng chung của cả dân tộc.
          </ImgBody>
        </div>
      </ImgFrame>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────
// S3 — TÌM ĐƯỜNG
// ─────────────────────────────────────────────────────────────────
function S3() {
  return (
    <section id="s3">
      <ImgFrame src={IMG.sunTrees} alt="Ánh sáng xuyên tán cây"
        filter="brightness(0.46) saturate(0.62)" overlay="bg-black/44"
        gradient="linear-gradient(to top,rgba(12,10,9,0.9) 0%,transparent 58%)"
        pos="bl">
        <ImgTag label="Khoảnh Khắc Tìm Đường" />
        <Hed size="h2" className="mb-6">"Không phải ai cũng<br />biết đi đâu…"</Hed>
        <ImgBody className="max-w-lg">
          Nhiều con đường cứu nước đã được thử nghiệm.<br />
          Nhưng thiếu đường lối đúng và tổ chức lãnh đạo thống nhất.<br />
          Cách mạng Việt Nam rơi vào khủng hoảng về phương hướng.
        </ImgBody>
      </ImgFrame>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────
// S4 — RA ĐỜI ĐẢNG  (scroll-brighten + rich academic block)
// ─────────────────────────────────────────────────────────────────
function S4() {
  const { ref: brightRef, ratio } = useScrollRatio();
  const bright = 0.20 + ratio * 0.80;
  return (
    <section id="s4">
      <div ref={brightRef} className="relative h-screen overflow-hidden">
        <img src={IMG.mountains} alt="Bình minh – Đảng Cộng sản Việt Nam ra đời"
          className="absolute inset-0 w-full h-full object-cover transition-[filter] duration-300"
          style={{ filter: `brightness(${bright}) saturate(0.5)` }} />
        <div className="absolute inset-0"
          style={{ background: "linear-gradient(to top,rgba(12,10,9,0.92) 0%,transparent 55%)" }} />
        <div className="absolute inset-0"
          style={{ background: "linear-gradient(135deg,rgba(100,5,16,0.24) 0%,transparent 55%)" }} />

        <div className="absolute bottom-0 left-0 pb-[clamp(44px,6vh,92px)] pl-[clamp(36px,5.5vw,100px)] max-w-2xl z-10">
          <div className={`transition-all duration-1000 ease-out ${ratio > 0.14 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"}`}>
            <ImgTag label="Khoảnh Khắc Ra Đời Đảng · 1930" />
            <Hed size="h2" className="mb-5">Khoảnh khắc được lựa chọn</Hed>
            <ImgBody className="max-w-md mb-7">
              Sự ra đời của Đảng Cộng sản Việt Nam (1930)<br />
              chấm dứt khủng hoảng về đường lối và lãnh đạo.<br />
              Cách mạng Việt Nam có mục tiêu rõ ràng và tổ chức thống nhất.
            </ImgBody>
            <div className="border-l-2 border-red-700/52 pl-5 max-w-md">
              <p className="text-[16px] text-white/70 italic leading-[1.75]" style={{ fontFamily: FB }}>
                "Một lựa chọn thầm lặng – nhưng làm thay đổi lịch sử."
              </p>
            </div>
          </div>
        </div>

        <div className="absolute inset-0 flex flex-col items-center justify-end pb-14 pointer-events-none">
          <p className="text-[10px] tracking-[0.3em] uppercase text-white/18 transition-opacity duration-500"
            style={{ fontFamily: FM, opacity: ratio > 0.55 ? 0 : 1 }}>
            ↓ Cuộn xuống — ánh sáng xuất hiện
          </p>
        </div>
      </div>

      {/* ── Academic block ── */}
      <AcadBlock title="Ý nghĩa sự ra đời của Đảng">
        <ASub>Bối cảnh lịch sử</ASub>
        <ABody>
          Đầu thế kỷ XX, Việt Nam chìm trong khủng hoảng về đường lối cứu nước.{"\n"}
          Các phong trào yêu nước theo khuynh hướng phong kiến và tư sản lần lượt thất bại.{"\n"}
          Cách mạng Việt Nam cần một lực lượng lãnh đạo mới, một học thuyết khoa học và một tổ chức thống nhất.
        </ABody>

        <ASub>Sự kiện ra đời</ASub>
        <ABody>
          Ngày 3/2/1930, tại Cửu Long (Hương Cảng),{"\n"}
          Nguyễn Ái Quốc chủ trì Hội nghị hợp nhất ba tổ chức cộng sản.{"\n"}
          Đảng Cộng sản Việt Nam chính thức ra đời.
        </ABody>

        <ASub>Ý nghĩa lịch sử</ASub>
        <ABullets items={[
          "Chấm dứt khủng hoảng về đường lối cứu nước",
          "Xác lập vai trò lãnh đạo của giai cấp công nhân",
          "Gắn cách mạng Việt Nam với phong trào cách mạng thế giới",
        ]} />
      </AcadBlock>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────
// S5 — GIỮ LỬA 1930–1945  (+ timeline academic block)
// ─────────────────────────────────────────────────────────────────
function S5() {
  return (
    <section id="s5">
      <ImgFrame src={IMG.tunnel} alt="Đường hầm ánh sáng – giữ lửa cách mạng"
        filter="brightness(0.48) saturate(0.58)" overlay="bg-black/36" pos="center">
        <div className="max-w-xl mx-auto">
          <ImgTag label="Giữ Vững Niềm Tin · 1930–1945" />
          <Hed size="h2" className="mb-7">Giữ niềm tin trong những<br />năm tháng gian nan</Hed>
          <ImgRule mx />
          <ImgBody>
            Đảng hoạt động trong điều kiện bị đàn áp khốc liệt.<br />
            Nhiều phong trào thất bại, nhiều cán bộ hy sinh.<br />
            Nhưng niềm tin vào nhân dân và đường lối cách mạng vẫn được giữ vững.
          </ImgBody>
        </div>
      </ImgFrame>

      <AcadBlock title="Chuẩn bị cho thắng lợi 1945">
        <ACaption>Không phải con đường bằng phẳng</ACaption>
        <ABody>
          Sau khi ra đời, Đảng phải đối mặt với sự khủng bố khốc liệt của thực dân Pháp.{"\n"}
          Hệ thống tổ chức nhiều lần bị phá vỡ.{"\n"}
          Nhưng tư tưởng cách mạng vẫn được giữ vững và lan tỏa trong quần chúng.
        </ABody>

        <div className="mt-8">
          <ATimeline entries={[
            {
              period: "1930–1931",
              lines: [
                "Cao trào Xô Viết Nghệ – Tĩnh",
                "Lần đầu tiên chính quyền cách mạng xuất hiện dưới hình thức sơ khai.",
              ],
            },
            {
              period: "1936–1939",
              lines: [
                "Đảng chuyển hướng đấu tranh, tận dụng mặt trận dân chủ.",
                "Thể hiện tư duy linh hoạt, không giáo điều.",
              ],
            },
            {
              period: "1939–1945",
              lines: [
                "Chuẩn bị lực lượng cho tổng khởi nghĩa.",
                "Kiên trì chiến lược lâu dài.",
              ],
            },
          ]} />
        </div>

        <p className="mt-10 text-[12px] tracking-[0.22em] uppercase text-red-600/55" style={{ fontFamily: FM }}>
          ↳ CMT8 là kết quả của 15 năm chuẩn bị
        </p>
      </AcadBlock>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────
// S6 — CMT8 1945  (+ deep academic block)
// ─────────────────────────────────────────────────────────────────
function S6() {
  return (
    <section id="s6">
      <ImgFrame src={IMG.revolution} alt="Cách mạng tháng Tám 1945"
        filter="brightness(0.5) saturate(0.44) contrast(1.06)" overlay=""
        gradient="linear-gradient(to top,rgba(12,10,9,0.92) 0%,rgba(0,0,0,0.14) 55%,transparent 100%)"
        pos="bl">
        <ImgTag label="Cách Mạng Tháng Tám · 1945" />
        <Hed size="h2" className="mb-5">Khi không ai đứng<br />ngoài lịch sử</Hed>
        <ImgBody className="max-w-md mb-3">
          Thời cơ xuất hiện khi phát xít Nhật đầu hàng Đồng minh.<br />
          Đảng kịp thời lãnh đạo toàn dân tổng khởi nghĩa.<br />
          Chính quyền về tay nhân dân trong thời gian rất ngắn.
        </ImgBody>
        <ImgCap>Lịch sử không còn của riêng ai.</ImgCap>
      </ImgFrame>

      <AcadBlock title="Nghệ thuật lãnh đạo của Đảng trong CMT8">
        <ASub>Thời cơ lịch sử</ASub>
        <ABody>
          Tháng 8/1945, phát xít Nhật đầu hàng Đồng minh.{"\n"}
          Chính quyền thực dân – phong kiến ở Đông Dương hoàn toàn tê liệt.{"\n"}
          Một "khoảng trống quyền lực" xuất hiện.
        </ABody>

        <ASub>Nghệ thuật lãnh đạo của Đảng</ASub>
        <ABullets items={[
          "Nhận diện đúng thời cơ lịch sử",
          "Phát động tổng khởi nghĩa trên phạm vi cả nước",
          "Kết hợp sức mạnh toàn dân – chính trị – vũ trang",
        ]} />

        <ASub>Kết quả</ASub>
        <ABody>
          Chỉ trong vòng chưa đầy 15 ngày,{"\n"}
          chính quyền từ trung ương đến địa phương về tay nhân dân.{"\n"}
          Một cuộc cách mạng gần như không đổ máu.
        </ABody>

        <AQuote>"Đây là thắng lợi của trí tuệ, tổ chức và lòng dân."</AQuote>
      </AcadBlock>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────
// S7 — ĐỔI MỚI 1986  (before/after split + deep academic block)
// ─────────────────────────────────────────────────────────────────
function S7() {
  const { ref, visible } = useScrollReveal(0.15);
  return (
    <section id="s7">
      {/* Before/After visual */}
      <div className="relative h-screen overflow-hidden">
        <div className="grid grid-cols-2 h-full">
          <div className="relative overflow-hidden bg-stone-950">
            <img src={IMG.streetVendor} alt="Việt Nam trước Đổi Mới"
              className="w-full h-full object-cover"
              style={{ filter: "grayscale(0.88) brightness(0.48)" }} />
            <div className="absolute inset-0 bg-black/20" />
            <div className="absolute inset-0"
              style={{ background: "linear-gradient(to right,transparent,rgba(12,10,9,0.52))" }} />
            <div className="absolute top-10 left-10">
              <span className="text-[9px] tracking-[0.3em] uppercase text-white/34 border border-white/12 px-3 py-1.5"
                style={{ fontFamily: FM }}>Trước Đổi Mới</span>
            </div>
          </div>
          <div className="relative overflow-hidden bg-stone-950">
            <img src={IMG.cityNight} alt="Việt Nam sau Đổi Mới"
              className="w-full h-full object-cover"
              style={{ filter: "brightness(0.62) saturate(1.1)" }} />
            <div className="absolute inset-0 bg-black/12" />
            <div className="absolute inset-0"
              style={{ background: "linear-gradient(to left,transparent,rgba(12,10,9,0.44))" }} />
            <div className="absolute top-10 right-10">
              <span className="text-[9px] tracking-[0.3em] uppercase text-white/34 border border-white/12 px-3 py-1.5"
                style={{ fontFamily: FM }}>Sau Đổi Mới</span>
            </div>
          </div>
          <div className="absolute top-0 left-1/2 -translate-x-px w-px h-full"
            style={{ background: "linear-gradient(to bottom,transparent,rgba(190,14,32,0.42),transparent)" }} />
        </div>

        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div ref={ref}
            className={`border-y border-red-800/40 px-16 py-10 text-center transition-all duration-1000 ease-out ${
              visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}
            style={{ background: "rgba(12,10,9,0.80)", backdropFilter: "blur(10px)" }}>
            <ImgTag label="Đổi Mới 1986" />
            <Hed size="h2">Dám nhìn thẳng<br />vào sự thật</Hed>
          </div>
        </div>
      </div>

      <AcadBlock title="Bản chất đường lối Đổi mới">
        <ASub>Thực trạng trước Đổi mới</ASub>
        <ABody>
          Trước năm 1986, nền kinh tế lâm vào khủng hoảng nghiêm trọng.{"\n"}
          Cơ chế bao cấp bộc lộ nhiều hạn chế.{"\n"}
          Đời sống nhân dân gặp nhiều khó khăn.
        </ABody>

        <ASub>Quyết định lịch sử</ASub>
        <ABody>
          Đại hội VI của Đảng (1986){"\n"}
          đánh dấu bước ngoặt trong tư duy lãnh đạo.{"\n"}
          Lần đầu tiên, Đảng thừa nhận sai lầm và chủ động đổi mới.
        </ABody>

        <ASub>Ý nghĩa</ASub>
        <ABullets items={[
          "Chuyển sang kinh tế thị trường định hướng XHCN",
          "Mở rộng hội nhập quốc tế",
          "Tạo tiền đề cho phát triển lâu dài",
        ]} />
      </AcadBlock>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────
// S8 — GEN Z  (2 frames, updated body)
// ─────────────────────────────────────────────────────────────────
function S8() {
  return (
    <section id="s8">
      <ImgFrame src={IMG.youngCouple} alt="Thế hệ trẻ Việt Nam"
        filter="brightness(0.6) saturate(0.82)" overlay=""
        gradient="linear-gradient(to top,rgba(12,10,9,0.9) 0%,transparent 55%)"
        pos="bl">
        <ImgTag label="Gen Z · Khoảnh Khắc Tiếp Nối" />
        <Hed size="h2" className="mb-5">Khoảnh khắc này<br />là của chúng ta</Hed>
        <ImgBody className="max-w-lg">
          Lịch sử không chỉ là những gì đã xảy ra.<br />
          Đó là chuỗi những quyết định trong hoàn cảnh khó khăn.<br />
          Thế hệ hôm nay không đứng ngoài lịch sử —<br />
          mà đang tiếp tục viết nó bằng cách riêng của mình.
        </ImgBody>
      </ImgFrame>

      <ImgFrame src={IMG.students} alt="Sinh viên Việt Nam"
        filter="brightness(0.55) saturate(0.78)" overlay=""
        gradient="linear-gradient(to top,rgba(12,10,9,0.92) 0%,transparent 55%)"
        pos="bl">
        <Hed size="h2" className="mb-5">Tương lai đang được viết.</Hed>
        <ImgBody className="max-w-md mb-4">
          Lịch sử Đảng không dừng lại trong sách,<br />
          mà tiếp tục trong hành động hôm nay.
        </ImgBody>
        <ImgCap>Bởi thế hệ hôm nay.</ImgCap>
      </ImgFrame>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────
// S9 — KẾT  (2 frames)
// ─────────────────────────────────────────────────────────────────
const CORNERS = ["top-10 left-10 border-t border-l","top-10 right-10 border-t border-r","bottom-10 left-10 border-b border-l","bottom-10 right-10 border-b border-r"];

function RedBg() {
  return (
    <>
      <div className="absolute inset-0 opacity-[0.055]"
        style={{ backgroundImage: NOISE512, backgroundSize: "512px 512px" }} />
      <div className="absolute inset-0 pointer-events-none"
        style={{ background: "radial-gradient(ellipse 62% 52% at 50% 50%, rgba(140,6,20,0.24) 0%, transparent 70%)" }} />
      {CORNERS.map((c, i) => <div key={i} className={`absolute w-7 h-7 border-red-800/24 ${c}`} />)}
    </>
  );
}

function S9() {
  const { ref: r1, visible: v1 } = useScrollReveal(0.25);
  const { ref: r2, visible: v2 } = useScrollReveal(0.25);
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  return (
    <section id="s9">
      <div className="relative min-h-screen flex items-center justify-center overflow-hidden" style={{ background: "#0f0208" }}>
        <RedBg />
        <div ref={r1} className={`relative z-10 text-center px-8 transition-all duration-1200 ease-out ${
          v1 ? "opacity-100 scale-100" : "opacity-0 scale-[0.97]"}`}>
          <DiamondRule />
          <div className="my-14">
            <Hed size="xxl" className="mb-5">Mỗi thế hệ</Hed>
            <Hed size="xxxl" className="text-red-400/70">đều có một khoảnh khắc</Hed>
          </div>
          <DiamondRule />
        </div>
      </div>

      <div className="relative min-h-screen flex items-center justify-center overflow-hidden" style={{ background: "#0f0208" }}>
        <RedBg />
        <div ref={r2} className={`relative z-10 text-center px-8 max-w-[560px] mx-auto transition-all duration-1100 ease-out ${
          v2 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"}`}>

          {[
            ["để lựa chọn,", "0.72"],
            ["hành động", "0.58"],
            ["và chịu trách nhiệm với lịch sử của mình.", "0.46"],
          ].map(([line, op]) => (
            <p key={line} className="text-[clamp(18px,2.1vw,28px)] leading-[1.8] italic mb-1"
              style={{ fontFamily: FB, color: `rgba(240,235,227,${op})` }}>{line}</p>
          ))}

          <div className="my-10 flex items-center gap-4 justify-center">
            <div className="h-px flex-1 max-w-[50px] bg-gradient-to-r from-transparent to-red-900/34" />
            <div className="w-1 h-1 bg-red-800/50 rotate-45" />
            <div className="h-px flex-1 max-w-[50px] bg-gradient-to-l from-transparent to-red-900/34" />
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button onClick={scrollToTop}
              className="group flex items-center gap-3 bg-red-800 hover:bg-red-700 text-white px-10 py-[14px] text-[11px] tracking-[0.2em] uppercase transition-all duration-300"
              style={{ fontFamily: FM }}>
              <RotateCcw size={12} strokeWidth={1.5} className="group-hover:-rotate-180 transition-transform duration-500" />
              Xem lại hành trình
            </button>
            <button onClick={() => navigator.share?.({ title: "Khoảnh Khắc Làm Nên Lịch Sử", url: window.location.href })}
              className="flex items-center gap-3 border border-white/14 hover:border-red-700/44 text-white/34 hover:text-white/70 px-10 py-[14px] text-[11px] tracking-[0.2em] uppercase transition-all duration-300"
              style={{ fontFamily: FM }}>
              <Share2 size={12} strokeWidth={1.5} />
              Chia sẻ
            </button>
          </div>

          <div className="flex items-center gap-5 justify-center mt-14">
            <div className="h-px w-14 bg-gradient-to-r from-transparent to-red-900/26" />
            <div className="w-1.5 h-1.5 bg-red-900/40 rotate-45" />
            <div className="h-px w-14 bg-gradient-to-l from-transparent to-red-900/26" />
          </div>
        </div>
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────
// Root
// ─────────────────────────────────────────────────────────────────
export default function App() {
  const progress = useScrollProgress();
  const active = useActiveSection();
  const navBg = useNavBg();
  return (
    <div className="bg-[#0c0a09] text-foreground overflow-x-hidden">
      <Grain />
      <ProgBar p={progress} />
      <TopNav active={active} navBg={navBg} />
      <S1 /><S2 /><S3 /><S4 /><S5 /><S6 /><S7 /><S8 /><S9 />
    </div>
  );
}
