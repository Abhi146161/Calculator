// App.jsx
import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import { FcCalculator } from "react-icons/fc";


// Scientific Calculator Buttons
const SCI_BUTTONS = ["sin", "cos", "tan", "log", "ln", "sqrt", "^", "( )"];

export default function App() {
  // States
  const [input, setInput] = useState("");
  const [history, setHistory] = useState([]);
  const [theme, setTheme] = useState("neon"); // neon | dark | matrix
  const [showScientific, setShowScientific] = useState(false);
  const [listening, setListening] = useState(false);

  // Refs
  const displayRef = useRef(null);
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const recognitionRef = useRef(null);
  const synthRef = useRef(window.speechSynthesis);

  // Calculator Buttons
  const baseButtons = [
    "7", "8", "9", "/",
    "4", "5", "6", "*",
    "1", "2", "3", "-",
    "0", ".", "=", "+",
    "C", "DEL"
  ];

  // Safe Eval Function 
  const safeEval = (expr) => {
    try {
      if (!expr || expr.trim() === "") return "";
      const prepared = expr
        .replace(/π/g, "Math.PI")
        .replace(/\^/g, "**")
        .replace(/sqrt\(/g, "Math.sqrt(")
        .replace(/sin\(/g, "Math.sin(")
        .replace(/cos\(/g, "Math.cos(")
        .replace(/tan\(/g, "Math.tan(")
        .replace(/log\(/g, "Math.log10(")
        .replace(/ln\(/g, "Math.log(");

      const res = eval(prepared);
      if (res === undefined) throw new Error("Invalid");

      // Handle floating values
      if (typeof res === "number" && !Number.isInteger(res)) {
        return parseFloat(res.toPrecision(12)).toString();
      }
      return res.toString();
    } catch (e) {
      return "Error";
    }
  };

  //Button Sounds
  const playClick = (freq = 520, duration = 0.06) => {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      const ctx = new AC();
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.value = freq;
      g.gain.value = 0.02;
      o.connect(g);
      g.connect(ctx.destination);
      o.start();
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
      o.stop(ctx.currentTime + duration + 0.01);
    } catch (e) {}
  };

  const playChime = () => {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      const ctx = new AC();
      const o1 = ctx.createOscillator();
      const o2 = ctx.createOscillator();
      const g = ctx.createGain();
      o1.type = "sine";
      o2.type = "sine";
      o1.frequency.value = 880;
      o2.frequency.value = 660;
      g.gain.value = 0.03;
      o1.connect(g);
      o2.connect(g);
      g.connect(ctx.destination);
      o1.start();
      o2.start();
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.55);
      o1.stop(ctx.currentTime + 0.58);
      o2.stop(ctx.currentTime + 0.58);
    } catch (e) {}
  };

  //Handle Button Clicks
  const handleClick = (value) => {
    playClick();
    if (value === "=") {
      const result = safeEval(input);
      setHistory((h) => [{ expression: input, result }, ...h]);
      setInput(result);
      if (result !== "Error") playChime();
      if (displayRef.current) {
        gsap.fromTo(
          displayRef.current,
          { scale: 0.98 },
          { scale: 1, duration: 0.45, ease: "elastic.out(1,0.6)" }
        );
      }
    } else if (value === "C") {
      setInput("");
    } else if (value === "DEL") {
      setInput((prev) => prev.slice(0, -1));
    } else {
      setInput((prev) => prev + value);
    }
  };

  //Keyboard Input
  useEffect(() => {
    const handleKey = (event) => {
      const { key } = event;
      if (!isNaN(key) || "+-*/.^()".includes(key)) setInput((prev) => prev + key);
      else if (key === "Enter") {
        event.preventDefault();
        const result = safeEval(input);
        setHistory((h) => [{ expression: input, result }, ...h]);
        setInput(result);
        if (result !== "Error") playChime();
      } else if (key === "Backspace") setInput((prev) => prev.slice(0, -1));
      else if (key === "Escape") setInput("");
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [input]);

  //Voice Recognition 
  useEffect(() => {
    const S = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!S) return;
    const r = new S();
    r.lang = "en-US";
    r.interimResults = false;
    r.continuous = false;
    recognitionRef.current = r;

    r.onresult = (e) => {
      const spoken = e.results[0][0].transcript;
      const expr = spoken
        .replace(/plus/gi, "+")
        .replace(/minus/gi, "-")
        .replace(/times|x/gi, "*")
        .replace(/divide by/gi, "/")
        .replace(/into/gi, "*")
        .replace(/power of|to the power of/gi, "^")
        .replace(/pi/gi, "π")
        .replace(/open bracket/gi, "(")
        .replace(/close bracket/gi, ")");
      setInput((prev) => prev + expr);
      setListening(false);
    };

    r.onerror = () => setListening(false);
    r.onend = () => setListening(false);
  }, []);

  const toggleListen = () => {
    if (!recognitionRef.current) return;
    if (listening) recognitionRef.current.stop();
    else recognitionRef.current.start();
    setListening((prev) => !prev);
  };

  //Text to Speech 
  const speak = (text) => {
    try {
      if (!synthRef.current) return;
      synthRef.current.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = "en-US";
      utter.rate = 0.95;
      synthRef.current.speak(utter);
    } catch (e) {}
  };

  //Particle Background 
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let w = (canvas.width = canvas.clientWidth);
    let h = (canvas.height = canvas.clientHeight);
    let particles = [];

    const create = (n) => {
      particles = [];
      for (let i = 0; i < n; i++) {
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: Math.random() * 1.6 + 0.5,
          vx: (Math.random() - 0.5) * 0.3,
          vy: (Math.random() - 0.5) * 0.3,
          hue: Math.random() * 360
        });
      }
    };

    const onResize = () => {
      w = canvas.width = canvas.clientWidth;
      h = canvas.height = canvas.clientHeight;
      create(Math.floor((w * h) / 14000));
    };

    onResize();
    const loop = () => {
      ctx.clearRect(0, 0, w, h);
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = w;
        if (p.x > w) p.x = 0;
        if (p.y < 0) p.y = h;
        if (p.y > h) p.y = 0;
        ctx.beginPath();
        if (theme === "matrix") {
          ctx.fillStyle = `rgba(0,255,120,0.06)`;
          ctx.fillRect(p.x, p.y, 2, 10);
        } else {
          ctx.fillStyle = `hsla(${p.hue}, 85%, 60%, 0.06)`;
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      });
      requestAnimationFrame(loop);
    };
    window.addEventListener("resize", onResize);
    loop();
    return () => window.removeEventListener("resize", onResize);
  }, [theme]);

  // Intro Animation
  useEffect(() => {
    if (containerRef.current) {
      gsap.fromTo(
        containerRef.current,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.9, ease: "power3.out" }
      );
    }
  }, []);

  // Export & Copy
  const exportHistory = (format = "txt") => {
    const content = history
      .map((h) => `${h.expression} = ${h.result}`)
      .join("\n");
    const blob = new Blob(
      [format === "txt" ? content : JSON.stringify(history, null, 2)],
      { type: format === "txt" ? "text/plain" : "application/json" }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download =
      format === "txt" ? "calc_history.txt" : "calc_history.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const copyAll = async () => {
    try {
      await navigator.clipboard.writeText(
        history.map((h) => `${h.expression} = ${h.result}`).join("\n")
      );
      gsap.fromTo(
        ".copy-btn",
        { scale: 1 },
        { scale: 1.06, duration: 0.12, yoyo: true, repeat: 1 }
      );
    } catch (e) {}
  };

  //UI
  return (
    <div
      ref={containerRef}
      className={`relative min-h-screen ${
        theme === "matrix"
          ? "bg-black"
          : "bg-gradient-to-br from-gray-900 via-gray-800 to-black"
      } text-white`}
    >
      {/* Background */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 w-full h-full"
      />

      <div className="relative z-10 flex flex-col items-center p-6">
        {/* Title */}
        <motion.h1
          initial={{ y: -30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.7 }}
          className="text-3xl sm:text-4xl font-extrabold font-mono mb-4 tracking-wide bg-clip-text"
        > 
        <div className="flex items-center gap-3">
  <FcCalculator className="text-5xl drop-shadow-lg hover:scale-110 transition-transform duration-300" />
  <h1
    className="
      bg-gradient-to-r from-green-600 via-lime-500 to-green-400
      text-4xl font-serif
      text-white
      px-4 py-2
      rounded-2xl
      shadow-lg
      hover:bg-gradient-to-r hover:from-lime-400 hover:to-green-300
      hover:text-black
      transition-all duration-300
      transform hover:scale-105
    "
  >
    Calcify Calculator
  </h1>
</div>

          
          
                            
        </motion.h1>

        {/* Top Controls */}
        <div className="flex gap-3 items-center mb-4 flex-wrap justify-center">
          <button
            onClick={() =>
              setTheme((t) =>
                t === "neon" ? "dark" : t === "dark" ? "matrix" : "neon"
              )
            }
            className="px-3 py-2 rounded-xl border border-white/10 backdrop-blur-sm text-sm hover:scale-105 transition-transform"
          >
            Theme: {theme}
          </button>
          <button
            onClick={() => setShowScientific((s) => !s)}
            className="px-3 py-2 rounded-xl border border-white/10 backdrop-blur-sm text-sm hover:scale-105 transition-transform"
          >
            {showScientific ? "Hide Scientific" : "Scientific"}
          </button>
          <button
            onClick={toggleListen}
            className={`px-3 py-2 rounded-xl border copy-btn border-white/10 backdrop-blur-sm text-sm hover:scale-105 transition-transform ${
              listening ? "ring-2 ring-cyan-400" : ""
            }`}
          >
            {listening ? "Listening..." : "🎙️ Voice"}
          </button>
          <button
            onClick={() => exportHistory("txt")}
            className="px-3 py-2 rounded-xl border border-white/10 backdrop-blur-sm text-sm hover:scale-105 transition-transform"
          >
            Export .txt
          </button>
          <button
            onClick={() => exportHistory("json")}
            className="px-3 py-2 rounded-xl border border-white/10 backdrop-blur-sm text-sm hover:scale-105 transition-transform"
          >
            Export .json
          </button>
          <button
            onClick={copyAll}
            className="px-3 py-2 rounded-xl border border-white/10 backdrop-blur-sm text-sm hover:scale-105 transition-transform"
          >
            Copy All
          </button>
        </div>

        {/* Display */}
        <motion.div
          ref={displayRef}
          layout
          className={`backdrop-blur-xl bg-white/5 border ${
            theme === "neon"
              ? "border-cyan-700 bg-black/30"
              : theme === "matrix"
              ? "border-green-800 bg-black/40"
              : "border-white/10 bg-white/5"
          } shadow-2xl w-full max-w-xs sm:max-w-sm md:max-w-md rounded-2xl p-5 mb-6`}
        >
          <div className="flex justify-between items-start">
            <div className="text-sm text-gray-300">
              Mode: {showScientific ? "Scientific" : "Standard"}
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  const res = safeEval(input);
                  setHistory((h) => [
                    { expression: input, result: res },
                    ...h,
                  ]);
                  speak(res);
                  playChime();
                }}
                className="text-xs px-2 py-1 rounded-md border border-white/10"
              >
                Speak
              </button>
              <button
                onClick={() => {
                  setInput("");
                  playClick();
                }}
                className="text-xs px-2 py-1 rounded-md border border-white/10"
              >
                Clear
              </button>
            </div>
          </div>
          <motion.div
            layout
            key={input}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-3 text-right text-2xl sm:text-3xl md:text-4xl font-mono tracking-wider break-words min-h-[56px]"
          >
            {input || "0"}
          </motion.div>
        </motion.div>

        {/* Buttons Grid */}
        <div className="grid grid-cols-4 gap-3 w-full max-w-xs sm:max-w-sm md:max-w-md">
          {baseButtons.map((btn) => (
            <motion.button
              key={btn}
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.94 }}
              onClick={() => handleClick(btn)}
              className={`p-3 sm:p-4 md:p-5 text-lg sm:text-xl rounded-xl font-semibold shadow-lg transition-all duration-200
                ${
                  btn === "="
                    ? "bg-gradient-to-br from-green-400 to-green-600 text-white"
                    : btn === "C"
                    ? "bg-gradient-to-br from-red-400 to-red-600 text-white"
                    : btn === "DEL"
                    ? "bg-gradient-to-br from-yellow-400 to-yellow-600 text-black"
                    : "bg-gradient-to-br from-gray-700 to-gray-900 text-white"
                }`}
            >
              {btn}
            </motion.button>
          ))}
          {/* Pi Button */}
          <motion.button
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
            onClick={() => handleClick("π")}
            className="p-3 sm:p-4 md:p-5 text-lg sm:text-xl rounded-xl font-semibold shadow-lg bg-gradient-to-br from-indigo-600 to-purple-600 text-white"
          >
            π
          </motion.button>
        </div>

        {/* Utility Buttons */}
        <div className="w-full max-w-md mt-3 grid grid-cols-3 gap-3">
          <motion.button
            onClick={() => {
              const res = safeEval(input);
              setHistory((h) => [{ expression: input, result: res }, ...h]);
              speak(res);
              playChime();
            }}
            whileTap={{ scale: 0.96 }}
            className="p-3 rounded-xl font-semibold shadow-lg bg-green-600 text-white"
          >
            Speak
          </motion.button>
        </div>

        {/* Scientific Buttons */}
        {showScientific && (
          <div className="grid grid-cols-4 gap-3 mt-4 max-w-md w-full">
            {SCI_BUTTONS.map((btn) => (
              <motion.button
                key={btn}
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.94 }}
                onClick={() => handleClick(btn + "(")}
                className="p-3 rounded-xl font-semibold shadow-lg bg-indigo-700 text-white"
              >
                {btn}
              </motion.button>
            ))}
          </div>
        )}

        {/* History Section */}
        {history.length > 0 && (
          <div className="mt-6 max-w-md w-full backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-4">
            <h2 className="text-lg font-bold mb-2">History</h2>
            <ul className="space-y-1 max-h-64 overflow-y-auto text-sm">
              {history.map((h, i) => (
                <li key={i} className="flex justify-between">
                  <span>{h.expression}</span>
                  <span>= {h.result}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
