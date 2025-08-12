import { useState, useEffect } from "react";

export default function Calculator() {
  const [input, setInput] = useState("");
  const [history, setHistory] = useState([]);

  const handleClick = (value) => {
    if (value === "=") {
      try {
        const result = eval(input).toString();
        setHistory([{ expression: input, result }, ...history]);
        setInput(result);
      } catch {
        setInput("Error");
      }
    } else if (value === "C") {
      setInput("");
    } else if (value === "DEL") {
      setInput(input.slice(0, -1));
    } else {
      setInput(input + value);
    }
  };

  useEffect(() => {
    const handleKeyPress = (event) => {
      const { key } = event;
      if (!isNaN(key) || "+-*/.".includes(key)) {
        setInput((prev) => prev + key);
      } else if (key === "Enter") {
        event.preventDefault();
        try {
          const result = eval(input).toString();
          setHistory([{ expression: input, result }, ...history]);
          setInput(result);
        } catch {
          setInput("Error");
        }
      } else if (key === "Backspace") {
        setInput((prev) => prev.slice(0, -1));
      } else if (key === "Escape") {
        setInput("");
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [input, history]);

  const buttons = [
    "7", "8", "9", "/",
    "4", "5", "6", "*",
    "1", "2", "3", "-",
    "0", ".", "=", "+",
    "C", "DEL"
  ];

  return (
    <div className="flex flex-col items-center min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black p-4 text-white">
      <h1 className="text-3xl sm:text-4xl font-extrabold mb-6 tracking-wide drop-shadow-lg text-center">
        💎 React Calculator
      </h1>

      {/* Display */}
      <div className="backdrop-blur-md bg-white/10 border border-white/20 shadow-2xl w-full max-w-xs sm:max-w-sm md:max-w-md rounded-2xl p-5 mb-6">
        <div className="text-right text-2xl sm:text-3xl font-mono tracking-wider break-all min-h-[50px]">
          {input || "0"}
        </div>
      </div>

      {/* Buttons */}
      <div className="grid grid-cols-4 gap-3 w-full max-w-xs sm:max-w-sm md:max-w-md">
        {buttons.map((btn) => (
          <button
            key={btn}
            onClick={() => handleClick(btn)}
            className={`p-3 sm:p-4 md:p-5 text-lg sm:text-xl rounded-xl font-semibold shadow-lg transform transition-all duration-200 hover:scale-105 active:scale-95
              ${btn === "="
                ? "bg-gradient-to-br from-green-400 to-green-600 hover:from-green-500 hover:to-green-700 text-white"
                : btn === "C"
                ? "bg-gradient-to-br from-red-400 to-red-600 hover:from-red-500 hover:to-red-700 text-white"
                : btn === "DEL"
                ? "bg-gradient-to-br from-yellow-400 to-yellow-600 hover:from-yellow-500 hover:to-yellow-700 text-black"
                : "bg-gradient-to-br from-gray-700 to-gray-900 hover:from-gray-600 hover:to-gray-800 text-white"}`}
          >
            {btn}
          </button>
        ))}
      </div>

      {/* History */}
      <div className="mt-8 backdrop-blur-md bg-white/10 border border-white/20 w-full max-w-xs sm:max-w-sm md:max-w-md rounded-xl p-4 max-h-48 overflow-y-auto shadow-inner">
        <h2 className="text-lg font-bold mb-3 border-b border-white/20 pb-1">🕒 History</h2>
        {history.length === 0 ? (
          <p className="text-gray-400 text-sm">No history yet</p>
        ) : (
          history.map((item, index) => (
            <div
              key={index}
              className="flex justify-between border-b border-white/10 py-1 text-sm"
            >
              <span className="text-gray-300">{item.expression}</span>
              <span className="font-bold text-green-300">{item.result}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
