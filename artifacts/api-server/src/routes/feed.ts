import { Router } from "express";
import { db, postsTable, commentsTable } from "@workspace/db";
import { GetTrendingPostsQueryParams } from "@workspace/api-zod";
import { desc, sql, gte } from "drizzle-orm";

const router = Router();

router.get("/feed/stats", async (_req, res) => {
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const [{ totalPosts }] = await db
    .select({ totalPosts: sql<number>`count(*)::int` })
    .from(postsTable);

  const [{ totalComments }] = await db
    .select({ totalComments: sql<number>`count(*)::int` })
    .from(commentsTable);

  const [{ postsToday }] = await db
    .select({ postsToday: sql<number>`count(*)::int` })
    .from(postsTable)
    .where(gte(postsTable.createdAt, todayStart));

  const [{ likesToday }] = await db
    .select({ likesToday: sql<number>`coalesce(sum(like_count), 0)::int` })
    .from(postsTable)
    .where(gte(postsTable.createdAt, todayStart));

  res.json({ totalPosts, totalComments, postsToday, likesToday });
});

router.get("/feed/trending", async (req, res) => {
  const query = GetTrendingPostsQueryParams.parse(req.query);
  const limit = query.limit ?? 5;

  const posts = await db
    .select()
    .from(postsTable)
    .orderBy(desc(sql`${postsTable.likeCount} + ${postsTable.commentCount}`))
    .limit(limit);

  res.json(posts);
});

export default router;
