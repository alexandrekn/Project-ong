import { Router } from "express";
import { query } from "../db/pool.js";
import { optionalAuth, requireAuth } from "../middleware/auth.js";
import { httpError } from "../utils/http.js";
import { logBusinessEvent } from "../services/businessObservability.js";

const router = Router();

router.get("/posts", optionalAuth, async (_req, res, next) => {
  try {
    const result = await query(
      `select fp.*, u.full_name as author, u.avatar_url
       from forum_posts fp
       left join users u on u.id = fp.author_id
       order by fp.created_at desc`
    );

    res.json(
      result.rows.map((post) => ({
        ...post,
        author: post.author || "Usuário PetConecta",
        avatar_url: post.avatar_url || "/assets/avatars/maria.jpg",
        time: "agora",
      }))
    );
  } catch (error) {
    next(error);
  }
});

router.post("/posts", requireAuth, async (req, res, next) => {
  try {
    if (!req.body.body) throw httpError(400, "Escreva o conteúdo do post.");
    const result = await query(
      `insert into forum_posts (author_id, category, title, body, image_url)
       values ($1, $2, $3, $4, $5)
       returning *`,
      [req.user.id, req.body.category || "Dica", req.body.title || null, req.body.body, req.body.image_url || null]
    );
    await logBusinessEvent({
      req,
      eventCode: "FORUM_POST_CREATED",
      action: "Post no fórum",
      entityType: "forum_post",
      entityId: result.rows[0].id,
      entityName: result.rows[0].title || result.rows[0].category,
      description: "Usuário publicou no fórum da comunidade.",
      metadata: { category: result.rows[0].category },
    });
    res.status(201).json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

router.post("/posts/:postId/comments", requireAuth, async (req, res, next) => {
  try {
    if (!req.body.body) throw httpError(400, "Escreva o comentário.");
    const result = await query(
      `insert into forum_comments (post_id, author_id, body)
       values ($1, $2, $3)
       returning *`,
      [req.params.postId, req.user.id, req.body.body]
    );
    await logBusinessEvent({
      req,
      eventCode: "FORUM_COMMENT_CREATED",
      action: "Comentário no fórum",
      entityType: "forum_comment",
      entityId: result.rows[0].id,
      description: "Usuário comentou em uma postagem do fórum.",
      metadata: { post_id: req.params.postId },
    });
    res.status(201).json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

export default router;
