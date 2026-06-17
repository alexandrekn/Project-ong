import { Lock, MessageCircle, UsersRound } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PublicLayout from "../components/PublicLayout";
import { api } from "../services/api";

export default function PublicForum() {
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    api.getForumPosts().then(setPosts);
  }, []);

  return (
    <PublicLayout>
      <section className="public-page-hero">
        <span className="eyebrow"><UsersRound size={16} /> Comunidade</span>
        <h1>Experiências, dúvidas e apoio para quem quer adotar.</h1>
        <p>Visitantes podem conhecer a comunidade. Para postar, comentar ou falar no chat, é necessário entrar na área logada.</p>
      </section>
      <section className="public-forum-preview">
        {posts.slice(0, 3).map((post) => (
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
      <section className="global-final-cta compact">
        <Lock size={34} />
        <h2>Entre para participar do fórum.</h2>
        <p>Com login, o usuário pode postar, comentar, conversar no chat e acompanhar adoções.</p>
        <div>
          <Link to="/login" className="primary-button"><MessageCircle size={18} /> Entrar</Link>
          <Link to="/cadastro" className="secondary-button">Criar conta</Link>
        </div>
      </section>
    </PublicLayout>
  );
}
