import { Router } from "express";
import { query } from "../db/pool.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.get("/me", requireAuth, async (req, res) => {
  res.json(req.profile);
});

router.get("/me/summary", requireAuth, async (req, res, next) => {
  try {
    const [
      donationsCount,
      donationsTotal,
      adoptionsCount,
      adoptionsInProgress,
      favorites,
      volunteerSignups,
      notifications,
    ] = await Promise.all([
      query(`select count(*)::int as count from donations where user_id = $1`, [req.user.id]),

      query(
        `select coalesce(sum(amount), 0)::numeric(12,2) as total
         from donations
         where user_id = $1 and status = 'paid'`,
        [req.user.id]
      ),

      query(`select count(*)::int as count from adoption_requests where adopter_id = $1`, [req.user.id]),

      query(
        `select count(*)::int as count
         from adoption_requests
         where adopter_id = $1 and status in ('draft', 'analysis', 'approved')`,
        [req.user.id]
      ),

      query(`select count(*)::int as count from favorites where user_id = $1`, [req.user.id]),

      query(`select count(*)::int as count from volunteer_signups where user_id = $1`, [req.user.id]),

      query(`select count(*)::int as count from notifications where user_id = $1 and read_at is null`, [req.user.id]),
    ]);

    return res.json({
      donations: donationsCount.rows[0].count,
      totalDonated: Number(donationsTotal.rows[0].total || 0),
      adoptions: adoptionsCount.rows[0].count,
      adoptionsInProgress: adoptionsInProgress.rows[0].count,
      favorites: favorites.rows[0].count,
      volunteerSignups: volunteerSignups.rows[0].count,
      notifications: notifications.rows[0].count,
      points: Number(req.user?.points || 0),
    });
  } catch (error) {
    next(error);
  }
});

export default router;