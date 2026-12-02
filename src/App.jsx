
import { useState } from 'react'
import {
  Bot, Plus, MessageSquare, Search, Settings,
  Send, Paperclip, Sparkles, PanelLeftClose,
  Menu, User, Trash2, ArrowUp, Globe, Code,
  Brain, Zap, X, LoaderCircle
} from 'lucide-react'
import './App.css'

const N8N_CHAT_URL = import.meta.env.VITE_N8N_CHAT_URL

const suggestions = [
  {
    icon: <Sparkles size={20} />,
    title: 'Explore AI',
    description: 'Discover ideas, tools and innovations.',
    prompt: 'Tell me about the latest AI innovations.'
  },
  {
    icon: <Code size={20} />,
    title: 'Build something',
    description: 'Write, debug and improve code.',
    prompt: 'Help me build a React application.'
  },
  {
    icon: <Globe size={20} />,
    title: 'Research',
    description: 'Explore topics and find answers.',
    prompt: 'Research the latest developments in AI.'
  },
  {
    icon: <Brain size={20} />,
    title: 'Learn & grow',
    description: 'Understand complex topics simply.',
    prompt: 'Teach me something interesting about machine learning.'
  }
]

function createSessionId() {
  return crypto.randomUUID()
}

function App() {
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState([])
  const [chats, setChats] = useState([])
  const [activeChat, setActiveChat] = useState(null)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [isLoading, setIsLoading] = useState(false)
  const [sessionId, setSessionId] = useState(() => {
    const saved = localStorage.getItem('vornai-session-id')
    if (saved) return saved
    const id = createSessionId()
    localStorage.setItem('vornai-session-id', id)
    return id
  })

  const sendMessage = async (text = input) => {
    const value = text.trim()
    if (!value || isLoading) return

    const chatId = activeChat || Date.now()

    setActiveChat(chatId)
    setMessages(prev => [...prev, { role: 'user', content: value }])
    setChats(prev => {
      if (prev.some(chat => chat.id === chatId)) return prev
      return [{ id: chatId, title: value.slice(0, 35) }, ...prev]
    })

    setInput('')
    setIsLoading(true)

    try {
      const response = await fetch(
        `${N8N_CHAT_URL}?action=sendMessage`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chatInput: value,
            sessionId
          })
        }
      )

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`)
      }

      const data = await response.json()

      const answer = Array.isArray(data)
        ? data[0]?.output ?? data[0]?.text ?? data[0]?.response
        : data.output ?? data.text ?? data.response ?? data.message

      if (!answer) {
        throw new Error('No assistant response received from n8n.')
      }

      setMessages(prev => [
        ...prev,
        { role: 'assistant', content: String(answer) }
      ])
    } catch (error) {
      console.error('VORNAI connection error:', error)
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: 'I could not connect to my AI backend. Please check that n8n is running and the workflow is published, then try again.'
        }
      ])
    } finally {
      setIsLoading(false)
    }
  }

  const newChat = () => {
    const id = createSessionId()
    setSessionId(id)
    localStorage.setItem('vornai-session-id', id)
    setMessages([])
    setActiveChat(null)
    setInput('')
  }

  const openChat = (chat) => {
    setActiveChat(chat.id)
    setMessages([
      { role: 'user', content: chat.title }
    ])
  }

  const deleteChat = (id) => {
    setChats(prev => prev.filter(chat => chat.id !== id))
    if (activeChat === id) newChat()
  }

  return (
    <div className="app-shell">

      {sidebarOpen && (
        <aside className="sidebar">
          <div className="sidebar-top">
            <div className="brand">
              <div className="brand-icon"><Bot size={23} /></div>
              <div>
                <span className="brand-name">VORNAI</span>
                <span className="brand-ai"> AI</span>
              </div>
            </div>
            <button className="icon-button" onClick={() => setSidebarOpen(false)}>
              <PanelLeftClose size={19} />
            </button>
          </div>

          <button className="new-chat-button" onClick={newChat}>
            <Plus size={18} />
            <span>New conversation</span>
          </button>

          <div className="sidebar-search">
            <Search size={17} />
            <input placeholder="Search conversations..." />
          </div>

          <div className="history-section">
            <p className="section-label">RECENT CHATS</p>
            {chats.length === 0 ? (
              <p className="empty-history">Your conversations will appear here.</p>
            ) : (
              chats.map(chat => (
                <div
                  key={chat.id}
                  className={`history-item ${activeChat === chat.id ? 'active' : ''}`}
                >
                  <button onClick={() => openChat(chat)}>
                    <MessageSquare size={16} />
                    <span>{chat.title}</span>
                  </button>
                  <button
                    className="delete-chat"
                    onClick={() => deleteChat(chat.id)}
                    title="Delete conversation"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))
            )}
          </div>

          <div className="sidebar-bottom">
            <div className="workspace-card">
              <div className="workspace-icon"><Zap size={17} /></div>
              <div>
                <strong>Personal workspace</strong>
                <span>Your AI space</span>
              </div>
            </div>

            <div className="user-profile">
              <div className="avatar">H</div>
              <div className="user-info">
                <strong>Habib</strong>
                <span>Personal account</span>
              </div>
              <button className="icon-button"><Settings size={18} /></button>
            </div>
            <div className="version-label">VORNAI AI · 1.0</div>
          </div>
        </aside>
      )}

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            {!sidebarOpen && (
              <button className="icon-button" onClick={() => setSidebarOpen(true)}>
                <Menu size={20} />
              </button>
            )}
            <span className="topbar-title">Workspace</span>
            <span className="topbar-divider">/</span>
            <span className="topbar-current">
              {activeChat
                ? chats.find(chat => chat.id === activeChat)?.title || 'Conversation'
                : 'New conversation'}
            </span>
          </div>

          <div className="topbar-right">
            <div className="online-status">
              <span className="status-dot"></span>
              Systems online
            </div>
            <button className="icon-button" onClick={newChat} title="New conversation">
              <Plus size={19} />
            </button>
          </div>
        </header>

        <section className="chat-area">
          {messages.length === 0 ? (
            <div className="welcome-screen">
              <div className="welcome-icon">
                <Bot size={38} />
                <span className="welcome-sparkle"><Sparkles size={15} /></span>
              </div>

              <div className="welcome-eyebrow">
                <span className="eyebrow-line"></span>
                YOUR PERSONAL AI ASSISTANT
                <span className="eyebrow-line"></span>
              </div>

              <h1>
                Think beyond.<br />
                <span>Make it happen.</span>
              </h1>

              <p className="welcome-description">
                Meet VORNAI AI — your intelligent workspace to explore ideas,
                solve problems, create and get things done.
              </p>

              <div className="suggestion-heading">
                <span>GET STARTED</span>
                <span className="suggestion-heading-line"></span>
              </div>

              <div className="suggestion-grid">
                {suggestions.map((item, index) => (
                  <button
                    className="suggestion-card"
                    key={index}
                    onClick={() => sendMessage(item.prompt)}
                  >
                    <div className="suggestion-icon">{item.icon}</div>
                    <div className="suggestion-text">
                      <strong>{item.title}</strong>
                      <span>{item.description}</span>
                    </div>
                    <ArrowUp className="suggestion-arrow" size={17} />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="messages-container">
              {messages.map((message, index) => (
                <div className={`message-row ${message.role}`} key={index}>
                  <div className="message-avatar">
                    {message.role === 'assistant'
                      ? <Bot size={19} />
                      : <User size={19} />}
                  </div>
                  <div className="message-content">
                    <span className="message-author">
                      {message.role === 'assistant' ? 'VORNAI AI' : 'YOU'}
                    </span>
                    <p>{message.content}</p>
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="message-row assistant">
                  <div className="message-avatar"><Bot size={19} /></div>
                  <div className="message-content">
                    <span className="message-author">VORNAI AI</span>
                    <div className="typing-indicator">
                      <LoaderCircle size={17} className="spin" />
                      Thinking...
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>

        <footer className="composer-area">
          <div className="composer">
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  sendMessage()
                }
              }}
              placeholder="Ask VORNAI anything..."
              rows={1}
            />

            <div className="composer-bottom">
              <div className="composer-tools">
                <button className="composer-tool" title="Attachments coming soon">
                  <Paperclip size={18} />
                </button>
                <span className="model-label">
                  <span className="model-dot"></span>
                  Gemini powered
                </span>
              </div>

              <button
                className="send-button"
                onClick={() => sendMessage()}
                disabled={!input.trim() || isLoading}
                title="Send message"
              >
                <ArrowUp size={20} />
              </button>
            </div>
          </div>
          <p className="disclaimer">
            <Sparkles size={12} /> VORNAI AI may make mistakes. Verify important information.
          </p>
        </footer>
      </main>
    </div>
  )
}

export default App
