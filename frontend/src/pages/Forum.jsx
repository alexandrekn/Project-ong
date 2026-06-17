import { MessageCircle, Plus, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import { api } from "../services/api";

export default function Forum() {
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    api.getForumPosts().then(setPosts);
  }, []);

  return (
    <AppLayout withTop={false}>
      <header className="forum-header">
        <div>
          <h1>Fórum 🐾</h1>
          <p>Compartilhe e aprenda com a comunidade</p>
        </div>
        <button className="pill-button"><Plus size={17} /> Novo Post</button>
      </header>

      <div className="search-box full"><Search size={18} /><span>O que você deseja compartilhar?</span></div>

      <section className="forum-list">
        {posts.map((post) => (
          <article className="post-card" key={post.id}>
            <div className="post-author">
              <img src={post.avatar_url} alt={post.author} />
              <div><strong>{post.author}</strong><small>{post.time}</small></div>
              <span>{post.category}</span>
            </div>
            <p>{post.body}</p>
            {post.image_url && <img className="post-image" src={post.image_url} alt="Publicação" />}
          </article>
        ))}
      </section>

      <Link to="/app/chat" className="chat-specialist"><MessageCircle size={18} /> Chat com especialista</Link>
    </AppLayout>
  );
}
