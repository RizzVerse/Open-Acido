import { useState } from "react";
import { ArrowUp, Bot, Plus, Sparkles, Menu, X } from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export default function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  async function sendMessage(text = input) {
    const content = text.trim();
    if (!content || busy) return;

    const next = [...messages, { role: "user", content }];
    setMessages(next);
    setInput("");
    setError("");
    setBusy(true);

    try {
      const response = await fetch(`${API_URL}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Request failed");
      setMessages([...next, { role: "assistant", content: data.reply }]);
    } catch (err) {
      setError(err.message || "Could not reach OPEN ACIDO API.");
    } finally {
      setBusy(false);
    }
  }

  function newChat() {
    setMessages([]);
    setError("");
    setSidebarOpen(false);
  }

  return (
    <div className="app-shell">
      {sidebarOpen && <button className="scrim" aria-label="Close menu" onClick={() => setSidebarOpen(false)} />}
      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="brand"><span className="brand-mark">O</span><span>OPEN <b>ACIDO</b></span></div>
        <button className="new-chat" onClick={newChat}><Plus size={17} /> New chat</button>
        <div className="side-note">
          <span className="dot" /> OPEN SOURCE PREVIEW
          <p>Your conversations stay in this browser for now. Persistent history is coming later.</p>
        </div>
        <div className="sidebar-bottom">THINK. CREATE. EXECUTE.</div>
      </aside>

      <main className="main">
        <header className="topbar">
          <button className="icon-btn mobile-menu" onClick={() => setSidebarOpen(!sidebarOpen)} aria-label="Toggle menu">
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <div className="model-label"><span className="live-dot" /> ACIDO CHAT <span className="version">v0.1</span></div>
          <div className="top-tag">FREE & OPEN SOURCE</div>
        </header>

        <section className={`conversation ${messages.length ? "has-messages" : ""}`}>
          {messages.length === 0 ? (
            <div className="welcome">
              <div className="orb"><Bot size={35} strokeWidth={1.4} /></div>
              <div className="eyebrow"><Sparkles size={13} /> YOUR OPEN AI ASSISTANT</div>
              <h1>What can I help<br /><em>you create?</em></h1>
              <p>Welcome to OPEN ACIDO. Ask a question, explore an idea, or start building something.</p>
              <div className="suggestions">
                {["Explain AI agents simply", "Help me write Python code", "Give me a creative project idea"].map(item =>
                  <button key={item} onClick={() => sendMessage(item)}>{item}<span>↗</span></button>
                )}
              </div>
            </div>
          ) : (
            <div className="messages">
              {messages.map((message, index) => (
                <article className={`message ${message.role}`} key={index}>
                  <div className="avatar">{message.role === "assistant" ? <Bot size={17} /> : "Y"}</div>
                  <div className="message-body">
                    <div className="message-name">{message.role === "assistant" ? "OPEN ACIDO" : "YOU"}</div>
                    <p>{message.content}</p>
                  </div>
                </article>
              ))}
              {busy && <div className="thinking"><span /><span /><span /> OPEN ACIDO IS THINKING</div>}
              <div className="end-anchor" />
            </div>
          )}
          {error && <div className="error-banner">{error}</div>}
        </section>

        <div className="composer-wrap">
          <form className="composer" onSubmit={e => { e.preventDefault(); sendMessage(); }}>
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
              placeholder="Message OPEN ACIDO..."
              rows={1}
              aria-label="Message OPEN ACIDO"
            />
            <button className="send-btn" disabled={!input.trim() || busy} aria-label="Send message"><ArrowUp size={19} /></button>
          </form>
          <div className="disclaimer">OPEN ACIDO can make mistakes. Verify important information.</div>
        </div>
      </main>
    </div>
  );
}
