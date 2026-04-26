import React from "react";
import Home from "./component/Home";
import { Flame } from "lucide-react";

function App() {
  return (
    <div>
      <h1 className="mt-4 text-5xl font-extrabold flex items-center gap-3 p-3">
        <Flame className="text-orange-500 w-10 h-10" />
        <span className="bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">
          Aagit
        </span>
      </h1>
      <Home />
    </div>
  );
}

export default App;
