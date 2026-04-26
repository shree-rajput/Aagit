import { Search, Info, Zap, Rocket, AlertCircle, ChevronDown, Code2, Terminal, Activity } from "lucide-react";
import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Howl } from "howler";

// --- SOUNDS ---
const clickSound = new Howl({
  src: ["fireSound.mp3"],
  volume: 0.4,
});

const successSound = new Howl({
  src: ["https://assets.mixkit.co/active_storage/sfx/1435/1435-preview.mp3"],
  volume: 0.3,
});

const fireSound = new Howl({
  src: ["/sound.mp3"],
  volume: 0.2,
  loop: true
});

// --- COMPONENTS ---

// Generate static initial particles to satisfy React 19 purity rules
const generateParticles = () =>
  [...Array(20)].map((_, i) => ({
    id: i,
    x: Math.random() * 100 + "%",
    scale: Math.random() * 2 + 1,
    duration: Math.random() * 3 + 2,
    delay: Math.random() * 5,
    width: Math.random() * 100 + 50 + "px",
    height: Math.random() * 200 + 100 + "px",
    drift: (Math.random() - 0.5) * 20 + "%"
  }));

const FireAnimation = () => {
  const [particles] = useState(generateParticles);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute bottom-0 rounded-full bg-gradient-to-t from-orange-600 via-yellow-500 to-transparent opacity-30 blur-xl"
          initial={{
            x: p.x,
            y: "100%",
            scale: p.scale,
            opacity: 0
          }}
          animate={{
            y: "-20%",
            opacity: [0, 0.4, 0],
            scale: [p.scale, p.scale * 1.5, p.scale * 0.5],
            x: `calc(${p.x} + ${p.drift})`
          }}
          transition={{
            duration: p.duration,
            repeat: Infinity,
            ease: "easeOut",
            delay: p.delay
          }}
          style={{
            width: p.width,
            height: p.height,
          }}
        />
      ))}
    </div>
  );
};

const SkeletonLoader = () => (
  <div className="space-y-6 w-full max-w-3xl mt-12 animate-pulse">
    {[1, 2, 3].map((i) => (
      <div key={i} className="h-20 bg-white/5 rounded-2xl border border-white/10" />
    ))}
  </div>
);

const SectionIcon = ({ type, className }) => {
  const iconMap = {
    summary: Info,
    analysis: Zap,
    recommendations: Rocket
  };
  const Icon = iconMap[type.toLowerCase()] || Activity;
  return <Icon className={className} />;
};

const AccordionItem = ({ section, index }) => {
  const [isOpen, setIsOpen] = useState(index === 0);

  const type = useMemo(() => {
    const title = section.title.toLowerCase();
    if (title.includes("summary")) return "summary";
    if (title.includes("analysis")) return "analysis";
    return "recommendations";
  }, [section.title]);

  const themes = {
    summary: {
      card: "from-blue-500/20 to-cyan-500/5 border-blue-500/30 text-blue-400",
      dot: "bg-blue-500/30"
    },
    analysis: {
      card: "from-amber-500/20 to-orange-500/5 border-amber-500/30 text-amber-400",
      dot: "bg-amber-500/30"
    },
    recommendations: {
      card: "from-emerald-500/20 to-teal-500/5 border-emerald-500/30 text-emerald-400",
      dot: "bg-emerald-500/30"
    }
  };

  const theme = themes[type] || {
    card: "from-zinc-500/20 to-zinc-500/5 border-zinc-500/30 text-zinc-400",
    dot: "bg-zinc-500/30"
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className={`group rounded-2xl border bg-gradient-to-br backdrop-blur-md overflow-hidden transition-all duration-300 ${theme.card} hover:shadow-2xl hover:shadow-orange-500/10`}
    >
      <button
        onClick={() => {
          setIsOpen(!isOpen);
          clickSound.play();
        }}
        className="w-full p-6 flex items-center justify-between text-left"
      >
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-xl bg-white/5 group-hover:scale-110 transition-transform duration-300">
            <SectionIcon type={type} className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold tracking-tight">{section.title}</h3>
        </div>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 15 }}
        >
          <ChevronDown className="w-6 h-6 opacity-50" />
        </motion.div>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
          >
            <div className="px-6 pb-6 pt-0 space-y-4">
              <div className="h-px w-full bg-white/10 mb-6" />
              <ul className="space-y-4">
                {section.points.map((point, i) => (
                  <motion.li
                    key={i}
                    initial={{ x: -10, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: i * 0.05 + 0.2 }}
                    className="flex gap-3 text-zinc-300 leading-relaxed"
                  >
                    <span className={`mt-2 w-1.5 h-1.5 rounded-full shrink-0 ${theme.dot}`} />
                    <span>
                      {point.split(/(\*\*.*?\*\*)/).map((part, idx) =>
                        part.startsWith('**') && part.endsWith('**')
                          ? <strong key={idx} className="text-white font-semibold">{part.slice(2, -2)}</strong>
                          : part
                      )}
                    </span>
                  </motion.li>
                ))}
              </ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

function Home() {
  const [username, setUsername] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleAnalyze = async () => {
    if (!username.trim()) return;

    // Start ambient fire sound on first interaction if not playing
    if (!fireSound.playing()) {
      fireSound.play();
    }

    setLoading(true);
    setError(null);
    setData(null);
    clickSound.play();

    try {
      // fetch(`${import.meta.env.VITE_API_URL}/analyze`);
      const res = await fetch(`${import.meta.env.VITE_API_URL}/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Analysis failed");
      setData(result.analysis);
      successSound.play();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  const sections = useMemo(() => {
    if (!data) return [];
    const clean = data.replace(/###\s+/g, "").replace(/#\s+/g, "");
    const lines = clean.split("\n");

    const result = [];
    let current = { title: "", points: [] };

    lines.forEach((line) => {
      const trimmedLine = line.trim();
      if (!trimmedLine) return;

      const lowerLine = trimmedLine.toLowerCase();
      if (
        lowerLine.includes("summary") ||
        lowerLine.includes("analysis") ||
        lowerLine.includes("recommendations") ||
        (trimmedLine.startsWith("**") && trimmedLine.endsWith("**"))
      ) {
        if (current.title) result.push(current);
        current = { title: trimmedLine.replace(/\*\*/g, ""), points: [] };
      } else if (current.title) {
        current.points.push(trimmedLine.replace(/^- /, "").replace(/^\* /, ""));
      }
    });

    if (current.title) result.push(current);
    return result;
  }, [data]);

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-zinc-100 flex flex-col items-center px-4 py-20 relative overflow-hidden">
      <FireAnimation />

      {/* BACKGROUND ACCENTS */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-orange-600/10 blur-[120px] rounded-full" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-amber-600/10 blur-[120px] rounded-full" />

      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="z-10 text-center max-w-2xl"
      >
        <h1 className="text-5xl md:text-7xl font-black mb-6 tracking-tighter">
          <span className="bg-gradient-to-r from-orange-400 via-amber-500 to-orange-600 bg-clip-text text-transparent drop-shadow-2xl">
            AAGIT
          </span>
        </h1>

        <p className="text-zinc-400 text-lg md:text-xl mb-12 font-light leading-relaxed">
          Unlock deep insights into your coding patterns, strengths, and growth areas with our AI-driven engine.
        </p>

        {/* INPUT BOX */}
        <div className="relative group max-w-lg mx-auto">
          <div className="absolute -inset-1 bg-gradient-to-r from-orange-600 to-amber-600 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200" />
          <div className="relative flex items-center bg-[#111] border border-white/10 rounded-2xl p-2 pl-4 shadow-2xl overflow-hidden">
            <Terminal className="w-6 h-6 text-zinc-500" />
            <input
              type="text"
              placeholder="github_username"
              className="bg-transparent border-none text-white p-4 flex-1 focus:outline-none placeholder:text-zinc-600 font-mono text-lg"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAnalyze()}
            />
            <button
              onClick={handleAnalyze}
              disabled={loading}
              className="bg-gradient-to-r from-orange-500 to-amber-600 px-6 py-4 rounded-xl font-bold flex items-center gap-2 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 disabled:hover:scale-100"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Search className="w-5 h-5" />
                  <span className="hidden sm:inline">Analyze</span>
                </>
              )}
            </button>
          </div>
        </div>
      </motion.div>

      {/* STATES */}
      <div className="z-10 w-full flex flex-col items-center">
        {loading && <SkeletonLoader />}

        {error && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-12 p-6 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center gap-4 text-red-400 max-w-md w-full"
          >
            <AlertCircle className="w-8 h-8 shrink-0" />
            <p className="font-medium">{error}</p>
          </motion.div>
        )}

        {data && !loading && (
          <div className="mt-20 w-full max-w-4xl space-y-6">
            <div className="flex items-center justify-between mb-8 px-4">
              <h2 className="text-3xl font-bold tracking-tight">Analysis Results</h2>
              <div className="flex gap-2 text-sm text-zinc-500">
                <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10">AI Generated</span>
                <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10">Real-time</span>
              </div>
            </div>

            <div className="grid gap-6">
              {sections.map((section, index) => (
                <AccordionItem key={index} section={section} index={index} />
              ))}
            </div>
          </div>
        )}

        {/* EMPTY STATE */}
        {!data && !loading && !error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            className="mt-32 text-center text-zinc-600"
          >
            <Code2 className="w-16 h-16 mx-auto mb-4 opacity-20" />
            <p className="text-xl italic font-light">Enter a username to begin the magic...</p>
          </motion.div>
        )}
      </div>
    </div>
  );
}

export default Home;
