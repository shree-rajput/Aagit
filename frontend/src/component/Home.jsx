import { Search } from "lucide-react";
import { useState } from "react";

function Home() {
  const [username, setUsername] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const handleAnalyze = async () => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username }),
      });
      const result = await res.json();
      setData(result.analysis);
    } catch (error) {
      // console.error("Error analyzing profile:", error);
      setError(error.message);
    }
    setLoading(false);
  };

  const parseSections = (text) => {
    const clean = text.replace(/\*\*/g, "").replace(/#/g, "");

    const lines = clean.split("\n");

    const sections = [];
    let current = { title: "", points: [] };

    lines.forEach((line) => {
      line = line.trim();
      if (!line) return;

      if (
        line.toLowerCase().includes("summary") ||
        line.toLowerCase().includes("analysis") ||
        line.toLowerCase().includes("recommendations")
      ) {
        if (current.title) sections.push(current);
        current = { title: line, points: [] };
      } else {
        current.points.push(line.replace(/^- /, ""));
      }
    });

    if (current.title) sections.push(current);

    return sections;
  };
  return (
    <div className="flex flex-col items-center justify-center mt-20">
      <h1 className="bg-gradient-to-r from-yellow-500 to-orange-500 bg-clip-text text-transparent text-4xl font-extrabold">
        GitHub Profile Analyzer
      </h1>

      <p className="text-amber-100">
        Analyze your GitHub profile with AI-powered insights
      </p>

      {/* INPUT SECTION */}
      <div className="flex items-center text-white bg-amber-400 p-3 rounded-2xl mt-8 shadow-2xl">
        <input
          type="text"
          placeholder="Enter GitHub username"
          className="border border-amber-50 bg-amber-100 text-black p-4 mr-2 rounded-2xl w-80 focus:outline-none focus:ring-2 focus:ring-yellow-400 shadow-lg"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />

        <button
          className="bg-amber-500 py-2 px-4 rounded-2xl hover:bg-amber-600 transition-all shadow-lg flex items-center gap-2"
          onClick={handleAnalyze}
        >
          <Search size={18} />
          Analyze
        </button>
      </div>

      {/* LOADING */}
      {loading && (
        <p className="mt-6 text-yellow-400 font-semibold animate-pulse">
          Analyzing...
        </p>
      )}
      {error && <p className="mt-6 text-red-500 font-semibold">{error}</p>}

      {/* RESULT SECTION (NEW DIV ✨) */}
      {data && (
        <div className="mt-12 w-full max-w-3xl px-4">
          <h2 className="text-3xl font-bold mb-6 text-center bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">
            AI Insights
          </h2>

          <div className="space-y-4">
            {parseSections(data).map((section, index) => (
              <AccordionItem key={index} section={section} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function AccordionItem({ section }) {
  const [open, setOpen] = useState(false);

  const getIcon = (title) => {
    if (title.toLowerCase().includes("summary")) return "🧾";
    if (title.toLowerCase().includes("analysis")) return "";
    if (title.toLowerCase().includes("recommendations")) return "🚀";
    return "✨";
  };

  return (
    <div className="border border-zinc-700 rounded-xl bg-zinc-900 shadow-md overflow-hidden hover:shadow-xl transition-all">
      {/* HEADER */}
      <div
        onClick={() => setOpen(!open)}
        className="cursor-pointer p-4 flex justify-between items-center hover:bg-zinc-800 transition"
      >
        <h3 className="font-semibold text-yellow-400 flex items-center gap-2">
          {getIcon(section.title)} {section.title}
        </h3>
        <span className="text-xl text-yellow-300">{open ? "−" : "+"}</span>
      </div>

      {/* CONTENT */}
      {open && (
        <div className="p-4 border-t border-zinc-700 animate-fadeIn">
          <ul className="space-y-2">
            {section.points.map((point, i) => (
              <li key={i} className="flex items-start gap-2 text-gray-300">
                <span className="text-yellow-400 mt-1">•</span>
                <span className="leading-relaxed">{point}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
export default Home;
