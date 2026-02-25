import React, { useEffect, useState, useRef, useCallback } from "react";
import { fetchNews, fetchWeatherByCity, fetchCricketData } from "./api";
import "./App.css";

// ===================================================================================
// === MODIFIED AuthModal: Now communicates with your backend API ===
// ===================================================================================
const AuthModal = ({ theme, onClose, onLoginSuccess }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoginView, setIsLoginView] = useState(true);
  const [error, setError] = useState("");

  const validateEmail = (email) => {
    const re = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
    return re.test(String(email).toLowerCase());
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // --- Frontend validation ---
    if (!email || !password) return setError("Email and Password are required.");
    if (!validateEmail(email)) return setError("Please enter a valid email address.");
    if (password.length < 6) return setError("Password must be at least 6 characters long.");

    try {
      let endpoint = "";
      let body = {};

      // Determine which API endpoint to call
      if (isLoginView) {
        endpoint = "http://localhost:3001/api/login";
        body = { email, password };
      } else {
        if (password !== confirmPassword) return setError("Passwords must match.");
        endpoint = "http://localhost:3001/api/register";
        body = { email, password };
      }

      // --- Make the API request to the backend ---
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      // If the backend returned an error, display it
      if (!response.ok) {
        throw new Error(data.message || "An error occurred.");
      }

      // --- Handle the successful response ---
      if (isLoginView) {
        // For login, we get a token back.
        // We save it in the browser's local storage to keep the user logged in.
        localStorage.setItem("authToken", data.token);
        alert(data.message);
        onLoginSuccess(); // Tell the main App component that login was successful
      } else {
        // For registration, we just show a success message and switch to the login view
        alert(data.message);
        toggleView();
      }

    } catch (err) {
      setError(err.message);
    }
  };

  const toggleView = () => {
    setIsLoginView(!isLoginView);
    setError(''); setEmail(''); setPassword(''); setConfirmPassword('');
  }

  return (
    // The JSX for the modal does NOT change.
    <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: theme === "dark" ? "rgba(0, 0, 0, 0.8)" : "rgba(255, 255, 255, 0.8)", backdropFilter: "blur(5px)", zIndex: 1000, display: "flex", justifyContent: "center", alignItems: "center" }} onClick={onClose} >
      <div style={{ background: theme === "dark" ? "#1e3a43" : "#f0f8ff", color: theme === "dark" ? "#fff" : "#121212", padding: "30px", borderRadius: "15px", boxShadow: "0 10px 25px rgba(0,0,0,0.5)", maxWidth: "400px", width: "90%", textAlign: "center", position: "relative" }} onClick={(e) => e.stopPropagation()} >
        <h2 style={{ color: "#00c6ff", marginBottom: "15px" }}> {isLoginView ? "Member Login" : "Create Account"} 🔓 </h2>
        {error && (<div style={{ color: '#ff5050', marginBottom: '10px', fontWeight: 600, padding: '8px', border: '1px solid #ff5050', borderRadius: '5px', background: 'rgba(255, 80, 80, 0.1)' }}>{error}</div>)}
        <form onSubmit={handleSubmit} style={{ display: "grid", gap: "10px" }}>
          <input type="email" placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} style={{ padding: "10px", borderRadius: "8px", border: `1px solid ${theme === "dark" ? "#555" : "#ccc"}`, background: theme === "dark" ? "#33515f" : "#fff", color: theme === "dark" ? "#fff" : "#121212" }} />
          <input type="password" placeholder="Password (min 6 chars)" value={password} onChange={(e) => setPassword(e.target.value)} style={{ padding: "10px", borderRadius: "8px", border: `1px solid ${theme === "dark" ? "#555" : "#ccc"}`, background: theme === "dark" ? "#33515f" : "#fff", color: theme === "dark" ? "#fff" : "#121212" }} />
          {!isLoginView && (<input type="password" placeholder="Confirm Password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} style={{ padding: "10px", borderRadius: "8px", border: `1px solid ${theme === "dark" ? "#555" : "#ccc"}`, background: theme === "dark" ? "#33515f" : "#fff", color: theme === "dark" ? "#fff" : "#121212" }} />)}
          <button type="submit" style={{ background: "linear-gradient(90deg,#00c6ff,#0072ff)", color: "#fff", padding: "10px", borderRadius: "8px", border: "none", fontWeight: 700, cursor: "pointer", marginTop: "10px" }}>{isLoginView ? "Login" : "Sign Up"}</button>
        </form>
        <p style={{ margin: "20px 0 0", fontSize: 14 }}>{isLoginView ? "Don't have an account?" : "Already have an account?"}<button onClick={toggleView} style={{ background: "none", border: "none", color: "#00c6ff", textDecoration: "underline", cursor: "pointer", marginLeft: "5px", fontWeight: 600 }}>{isLoginView ? "Sign up here" : "Log in"}</button></p>
        <button onClick={onClose} style={{ position: "absolute", top: "10px", right: "10px", background: "none", border: "none", color: theme === "dark" ? "#ccc" : "#444", fontSize: "24px", lineHeight: 1, cursor: "pointer" }}>&times;</button>
      </div>
    </div>
  );
};


// ===================================================================================
// === MODIFIED App Component: Manages real authentication state ===
// ===================================================================================
export default function App() {
  const [news, setNews] = useState([]);
  const [customNews, setCustomNews] = useState([]); // We will replace this later
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("top");
  const [city, setCity] = useState("All India");
  const [language, setLanguage] = useState("en");
  const [search, setSearch] = useState("");
  const [nextPage, setNextPage] = useState(null);
  const [timeInfo, setTimeInfo] = useState({ greeting: "", time: "", day: "" });
  const [isScrolled, setIsScrolled] = useState(false);
  const [summaries, setSummaries] = useState({});
  const [showAddNews, setShowAddNews] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newImage, setNewImage] = useState("");
  const observer = useRef();
  const [cricket, setCricket] = useState(null);
  const [theme, setTheme] = useState("dark");

  // --- MODIFIED AUTHENTICATION STATE ---
  const [showAuthModal, setShowAuthModal] = useState(false);
  // The user is logged in if an authToken exists in localStorage
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem("authToken"));
  // The old 'users' state is removed.

  const [speakingIndex, setSpeakingIndex] = useState(null);
  const utteranceRef = useRef(null);
  const voicesRef = useRef([]);

  const categories = [{ id: "top", name: "Top News" }, { id: "politics", name: "Politics" }, { id: "sports", name: "Sports" }, { id: "science", name: "Science" }, { id: "business", name: "Business" }, { id: "technology", name: "Technology" }, { id: "health", name: "Health" }];
  const states = ["All India", "Andhra Pradesh", "Telangana", "Karnataka", "Maharashtra", "Tamil Nadu", "Kerala", "Delhi", "Gujarat", "Rajasthan", "West Bengal"];
  const languages = [{ code: "en", name: "English" }, { code: "hi", name: "Hindi" }, { code: "te", name: "Telugu" }, { code: "ta", name: "Tamil" }, { code: "ml", name: "Malayalam" }, { code: "kn", name: "Kannada" }, { code: "gu", name: "Gujarati" }, { code: "mr", name: "Marathi" }, { code: "pa", name: "Punjabi" }, { code: "bn", name: "Bengali" }];
  const langMap = { en: "en-IN", hi: "hi-IN", te: "te-IN", ta: "ta-IN", ml: "ml-IN", kn: "kn-IN", gu: "gu-IN", mr: "mr-IN", pa: "pa-IN", bn: "bn-IN" };

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const hour = now.getHours();
      const greeting = hour < 12 ? "Good Morning 🌅" : hour < 17 ? "Good Afternoon ☀️" : "Good Evening 🌙";
      const time = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      const day = now.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });
      setTimeInfo({ greeting, time, day });
    };
    updateTime();
    const timer = setInterval(updateTime, 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    const loadVoices = () => { voicesRef.current = window.speechSynthesis.getVoices() || []; };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => { window.speechSynthesis.onvoiceschanged = null; };
  }, []);

  useEffect(() => {
    const main = document.getElementById("mainScroll");
    const handleScroll = (e) => setIsScrolled(e?.target?.scrollTop > 10);
    main?.addEventListener("scroll", handleScroll);
    return () => main?.removeEventListener("scroll", handleScroll);
  }, []);

  const loadData = useCallback(async (reset = false, q = "") => {
    if (loading && !reset) return;
    setLoading(true);
    try {
      const res = await fetchNews({ category, city, q, nextPage: reset ? "" : nextPage, language });
      const articles = Array.isArray(res.articles) ? res.articles : [];
      if (reset) setNews(articles);
      else setNews((prev) => [...prev, ...articles]);
      setNextPage(res.nextPage);
    } catch (err) { console.error("fetchNews error:", err); }
    finally { setLoading(false); }
  }, [category, city, nextPage, loading, language]);

  useEffect(() => {
    loadData(true, search);
    fetchWeatherByCity(city).then(setWeather);
  }, [category, city, language]);

  useEffect(() => {
    const loadOtherData = async () => {
      fetchCricketData().then(setCricket);
    }
    loadOtherData();
    const interval = setInterval(loadOtherData, 60000);
    return () => clearInterval(interval);
  }, []);

  const handleSearch = (e) => { e.preventDefault(); loadData(true, search.trim()); };

  const lastNewsRef = useCallback((node) => {
    if (loading) return;
    if (observer.current) observer.current.disconnect();
    observer.current = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && nextPage) {
        loadData(false, search.trim());
      }
    });
    if (node) observer.current.observe(node);
  }, [loading, nextPage, loadData, search]);


  // --- MODIFIED AUTHENTICATION HANDLERS ---
  const handleLoginSuccess = () => {
    setIsLoggedIn(true);
    setShowAuthModal(false);
  };
  
  // The handleRegister function is no longer needed here.

  const handleLogout = () => {
    // Remove the token from storage
    localStorage.removeItem("authToken");
    setIsLoggedIn(false);
    setSummaries({});
    if (speakingIndex !== null) stopSpeaking(true);
    alert("You have been logged out.");
  };

  const speakSummary = (text, index) => {
    if (!isLoggedIn) return setShowAuthModal(true); // OLD: !isAuthenticated()
    if (!text || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();

    const utter = new SpeechSynthesisUtterance(text);
    const targetLang = (langMap[language] || "en-IN").split("-")[0];
    const voice = voicesRef.current.find(v => v.lang.startsWith(targetLang));
    if (voice) utter.voice = voice;
    utter.lang = langMap[language] || "en-IN";
    utter.onstart = () => { utteranceRef.current = utter; setSpeakingIndex(index); };
    utter.onend = () => { utteranceRef.current = null; setSpeakingIndex(null); };
    utter.onerror = () => { utteranceRef.current = null; setSpeakingIndex(null); };
    window.speechSynthesis.speak(utter);
  };

  const stopSpeaking = (forced = false) => {
    if (!forced && !isLoggedIn) return setShowAuthModal(true); // OLD: !isAuthenticated()
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    utteranceRef.current = null;
    setSpeakingIndex(null);
  };

  const handleAISummary = (i, title, description, content) => {
    if (!isLoggedIn) return setShowAuthModal(true); // OLD: !isAuthenticated()
    const key = `news_${i}`;
    if (summaries[key]) {
      if (speakingIndex === i) stopSpeaking();
      setSummaries((prev) => { const copy = { ...prev }; delete copy[key]; return copy; });
      return;
    }
    const baseText = description || content || title || "";
    const short = baseText.split(" ").slice(0, 40).join(" ");
    const summary = `AI Summary: ${short}...`;
    setSummaries((prev) => ({ ...prev, [key]: summary }));
  };

  const handleAddNews = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return alert("Enter news title!");
    const newEntry = { title: newTitle, description: newDescription, image_url: newImage || `https://picsum.photos/640/360?random=${Date.now()}`, link: "#", custom: true };
    setCustomNews((prev) => [newEntry, ...prev]);
    setNewTitle(""); setNewDescription(""); setNewImage(""); setShowAddNews(false);
  };

  const widgets = [
    { title: "🏏 Live Cricket", value: cricket ? `${cricket.name} - ${cricket.score}` : "Loading..." },
    { title: "🌤 Weather", value: weather ? `${city}: ${Math.round(weather.main?.temp)}°C` : "Loading..." },
  ];

  const allNews = [...customNews, ...news];

  return (
    <div className="app-container" data-theme={theme}>
      {/* --- MODIFIED AuthModal RENDER --- */}
      {showAuthModal && (
        <AuthModal 
          theme={theme} 
          onClose={() => setShowAuthModal(false)} 
          onLoginSuccess={handleLoginSuccess} 
        />
      )}
      
      <div className={isScrolled ? "header-wrapper scrolled" : "header-wrapper"}>
        <header className="app-header">
          <div className="time-info">
            <div>{timeInfo.greeting}</div>
            <div>{timeInfo.day}, {timeInfo.time}</div>
          </div>
          <div className="app-title">NEWS WAVES</div>
          <div className="header-controls">
            <button onClick={isLoggedIn ? handleLogout : () => setShowAuthModal(true)} style={{ background: isLoggedIn ? '#FF4500' : 'linear-gradient(90deg, #00c6ff, #0072ff)', color: "#fff", border: "none", borderRadius: 8, padding: "6px 12px", cursor: "pointer", fontWeight: 600, fontSize: 14 }}>{isLoggedIn ? "Logout" : "Login"}</button>
            <button onClick={() => setTheme((prev) => (prev === "dark" ? "light" : "dark"))} style={{ background: "rgba(0,0,0,0.2)", color: "#fff", border: "1px solid rgba(255,255,255,0.5)", borderRadius: 8, padding: "6px 10px", cursor: "pointer", fontSize: 18, lineHeight: 1 }}>{theme === "dark" ? "☀️" : "🌙"}</button>
            <select value={language} onChange={(e) => setLanguage(e.target.value)} style={{ background: "rgba(145, 144, 164, 0.71)", color: "#201a1a", border: "1px solid rgba(255,255,255,0.84)", borderRadius: 8, padding: "6px 8px" }}>
              {languages.map((lang) => (<option key={lang.code} value={lang.code}>{lang.name}</option>))}
            </select>
          </div>
        </header>
        <div className="search-bar">
          <form onSubmit={handleSearch} className="search-form">
            <input type="text" placeholder="Search latest news..." value={search} onChange={(e) => setSearch(e.target.value)} className="search-input" />
            <button type="submit" className="search-button">🔍</button>
          </form>
        </div>
        <nav className="category-nav">
          {categories.map((c) => (<button key={c.id} onClick={() => setCategory(c.id)} className={`category-button ${category === c.id ? "active" : ""}`}>{c.name}</button>))}
          <select value={city} onChange={(e) => setCity(e.target.value)} style={{ background: "rgba(0,0,0,0.3)", color: "white", border: "1px solid #ffffff55", borderRadius: 8, padding: "6px 8px", fontWeight: 600 }}>
            {states.map((s) => (<option key={s} value={s}>{s}</option>))}
          </select>
        </nav>
      </div>

      <main className="main-content-area">
        <aside 
          className="left-column" 
          style={{ 
            maxHeight: 'calc(100vh - 140px)',
            overflowY: 'auto'
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            {allNews.length > 0 && !loading && allNews.slice(0, 1).map((item, index) => (
              <div
                key={`breaking-${index}`}
                className="widget-card"
                onClick={() => isLoggedIn ? window.open(item.link, '_blank') : setShowAuthModal(true)}
                style={{ cursor: 'pointer' }}
                title="Click to read more"
              >
                <div className="widget-title">📢 Breaking News</div>
                <div className="widget-value" style={{ fontSize: '0.9em', lineHeight: '1.4' }}>
                  {item.title}
                </div>
              </div>
            ))}

            {widgets.map((w, i) => (
              <div key={i} className="widget-card">
                <div className="widget-title">{w.title}</div>
                <div className="widget-value">{w.value}</div>
              </div>
            ))}

            <button onClick={() => setShowAddNews(!showAddNews)} className={`category-button ${showAddNews ? 'active' : ''}`} style={{ padding: "10px 12px", borderRadius: 12, width: '100%' }}>➕ {showAddNews ? "Close Add News" : "Add News"}</button>
            {showAddNews && (
              <form onSubmit={handleAddNews} className="add-news-form">
                <input type="text" placeholder="Title" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} />
                <textarea placeholder="Description" rows="3" value={newDescription} onChange={(e) => setNewDescription(e.target.value)} />
                <input type="text" placeholder="Image URL (optional)" value={newImage} onChange={(e) => setNewImage(e.target.value)} />
                <button type="submit">Save News</button>
              </form>
            )}
          </div>
        </aside>

        <section id="mainScroll" className="news-feed">
          <div className="news-grid">
            {allNews.map((item, i) => {
              const cardRef = i === allNews.length - 1 ? lastNewsRef : null;
              const key = `news_${i}`;
              const summary = summaries[key];
              return (
                <article key={`${item.link}-${i}`} ref={cardRef} className={`news-article ${speakingIndex === i ? "speaking" : ""}`}>
                  <div className="article-image-wrapper">
                    <img src={item.image_url || `https://picsum.photos/640/360?random=${i}`} alt={item.title} className="article-image"/>
                  </div>
                  <div className="article-body">
                    <h3 className="article-title">{item.title}</h3>
                    {summary && (
                      <div className="summary-box">
                        <div className="summary-text">{summary}</div>
                        <div className="summary-controls">
                          {speakingIndex === i ? (
                            <button onClick={() => stopSpeaking()} className="btn btn-stop">⏹ Stop</button>
                          ) : (
                            <button onClick={() => speakSummary(summary, i)} className="btn btn-speak">🔊 Speak Summary</button>
                          )}
                          <div className="summary-voice-info">Voice: {langMap[language] || "default"}</div>
                        </div>
                      </div>
                    )}
                    <div className="article-actions">
                      {!item.custom && (<button onClick={() => isLoggedIn ? window.open(item.link, '_blank') : setShowAuthModal(true)} className="btn btn-read-more">Read More →</button>)}
                      <button onClick={() => handleAISummary(i, item.title, item.description, item.content)} className="category-button">AI Summary</button>
                    </div>
                  </div>
                </article>
              );
            })}
            {loading && <div className="loading-indicator">Loading News...</div>}
          </div>
        </section>
      </main>
    </div>
  );
}