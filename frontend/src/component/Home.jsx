import { Search } from "lucide-react";
import { useState } from "react";

function Home() {
  const [username, setUsername] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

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
      console.error("Error analyzing profile:", error);
    }
    setLoading(false);
  };

  return (
    <div
      className="flex flex-col items-center
    justify-center mt-20 "
    >
      <h1 className="bg-gradient-to-r from-yellow-500 to-orange-500 bg-clip-text  text-transparent text-4xl font-extrabold">
        GitHub Profile Analyzer
      </h1>
      <p className="text-amber-100">
        analyze Your Github profile with Ai-powered insights
      </p>

      <div className="flex flex-wrap text-white bg-amber-400 p-3 rounded-2xl mt-8 shadow-2xl">
        <input
          type="text"
          placeholder="Enter GitHub username"
          className="border border-amber-50 bg-amber-100 text-black p-4 mr-2 rounded-2xl w-80 focus:outline-none  focus:ring-2 focus:ring-yellow-400 shadow-lg"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <button
          className="bg-amber-500 py-2 px-3 rounded-2xl  hover:bg-amber-600 transition-color shadow-lg flex items-center"
          onClick={handleAnalyze}
        >
          <Search /> Analyze
        </button>
        {loading && <p>Analyzing...</p>}

        {/* Result */}
        {data && (
          <div className="p-4 border rounded-lg shadow-md max-w-md">
            <h2 className="font-bold mb-2">AI Analysis:</h2>
            <p>{data.analysis}</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Home;
