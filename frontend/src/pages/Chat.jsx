import { ArrowLeft, MoreVertical, Phone, Send, Video } from "lucide-react";
import { Link } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import { CHAT_MESSAGES } from "../data/mockData";

export default function Chat() {
  return (
    <AppLayout withTop={false}>
      <section className="chat-screen">
        <header className="chat-header">
          <Link to="/app/forum" className="back-soft"><ArrowLeft size={20} /></Link>
          <img src="/assets/avatars/dra-ana.jpg" alt="Dra. Ana" />
          <div><strong>Dra. Ana Lima</strong><small>🟢 Veterinária • Online</small></div>
          <button><Phone size={18} /></button>
          <button><Video size={18} /></button>
          <button><MoreVertical size={18} /></button>
        </header>

        <div className="chat-day">Hoje, 14:00</div>
        <div className="messages-list">
          {CHAT_MESSAGES.map((message) => (
            <div key={message.id} className={message.from === "me" ? "message-row me" : "message-row"}>
              {message.from !== "me" && <img src="/assets/avatars/dra-ana.jpg" alt="Dra. Ana" />}
              <div>
                <p>{message.body}</p>
                <small>{message.time}</small>
              </div>
            </div>
          ))}
        </div>

        <form className="chat-input" onSubmit={(event) => event.preventDefault()}>
          <input placeholder="Digite sua mensagem..." />
          <button><Send size={20} /></button>
        </form>
      </section>
    </AppLayout>
  );
}
