
import { useState, useRef, useEffect } from "react";
import "./App.css";

function App() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Hello! 👋 I am Llama 3.2. How can I help you today?"
    }
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async () => {
    const message = input.trim();

    if (!message || loading) return;

    setMessages(prev => [
      ...prev,
      { role: "user", content: message }
    ]);

    setInput("");
    setLoading(true);

    try {
      const response = await fetch(
      `http://localhost:8081/chat?q=${encodeURIComponent(message)}`
      );

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const answer = await response.text();

      setMessages(prev => [
        ...prev,
        { role: "assistant", content: answer }
      ]);

    } catch (error) {
      setMessages(prev => [
        ...prev,
        {
          role: "assistant",
          content: "Sorry! Unable to connect to the backend. Please check your Spring Boot application."
        }
      ]);
      console.error(error);

    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([
      {
        role: "assistant",
        content: "Chat cleared! What would you like to ask?"
      }
    ]);
  };

  return (
    <div className="app">

      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">AI</div>
          <h2>Ollama Chat</h2>
        </div>

        <button className="new-chat" onClick={clearChat}>
          + New Chat
        </button>

        <div className="sidebar-info">
          <p>MODEL</p>
          <div className="model">
            <span className="status-dot"></span>
            Llama 3.2
          </div>
          <p className="local-text">Running locally with Ollama</p>
        </div>

        <div className="sidebar-footer">
          Powered by Spring AI
        </div>
      </aside>

      <main className="main">
        <header className="header">
          <div>
            <h3>AI Assistant</h3>
            <span>Chat with your local Llama model</span>
          </div>
          <span className="online">● Online</span>
        </header>

        <section className="chat-area">
          <div className="messages">

            {messages.map((msg, index) => (
              <div
                key={index}
                className={`message-row ${msg.role}`}
              >
                <div className="avatar">
                  {msg.role === "user" ? "U" : "AI"}
                </div>

                <div className="message-content">
                  <strong>
                    {msg.role === "user" ? "You" : "Llama 3.2"}
                  </strong>
                  <div className="bubble">
                    {msg.content}
                  </div>
                </div>
              </div>
            ))}

            {loading && (
              <div className="message-row assistant">
                <div className="avatar">AI</div>
                <div className="message-content">
                  <strong>Llama 3.2</strong>
                  <div className="bubble typing">
                    Thinking<span>.</span><span>.</span><span>.</span>
                  </div>
                </div>
              </div>
            )}

            <div ref={chatEndRef}></div>
          </div>
        </section>

        <footer className="input-section">
          <div className="input-box">
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
              placeholder="Ask anything to Llama..."
              rows="1"
              disabled={loading}
            />

            <button
              className="send-btn"
              onClick={sendMessage}
              disabled={loading || !input.trim()}
            >
              ↑
            </button>
          </div>

          <p className="disclaimer">
            Llama 3.2 can make mistakes. Verify important information.
          </p>
        </footer>
      </main>

    </div>
  );
}

export default App;
