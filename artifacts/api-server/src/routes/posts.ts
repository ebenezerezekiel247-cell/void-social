import { Router } from "express";
import { db, postsTable, commentsTable } from "@workspace/db";
import {
  CreatePostBody,
  ListPostsQueryParams,
  GetPostParams,
  DeletePostParams,
  LikePostParams,
} from "@workspace/api-zod";
import { eq, desc, sql } from "drizzle-orm";
import { randomBytes } from "crypto";
import { requireAuth } from "../middlewares/requireAuth";

const router = Router();

function generateAnonHandle(): string {
  const adjectives = ["ghost", "shadow", "void", "echo", "phantom", "specter", "mist", "cipher", "veil", "null"];
  const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
  const hex = randomBytes(2).toString("hex");
  return `${adj}_${hex}`;
}

router.get("/posts", async (req, res) => {
  const query = ListPostsQueryParams.parse(req.query);
  const limit = query.limit ?? 20;

  const posts = await db
    .select()
    .from(postsTable)
    .orderBy(desc(postsTable.createdAt))
    .limit(limit);

  res.json({ posts, nextCursor: null });
});

router.post("/posts", requireAuth, async (req, res) => {
  const body = CreatePostBody.parse(req.body);
  const anonHandle = generateAnonHandle();

  const [post] = await db
    .insert(postsTable)
    .values({
      content: body.content,
      imageUrl: body.imageUrl ?? null,
      anonHandle,
    })
    .returning();

  res.status(201).json(post);
});

router.get("/posts/:postId", async (req, res) => {
  const { postId } = GetPostParams.parse(req.params);

  const [post] = await db
    .select()
    .from(postsTable)
    .where(eq(postsTable.id, postId));

  if (!post) {
    res.status(404).json({ error: "Post not found" });
    return;
  }

  res.json(post);
});

router.delete("/posts/:postId", requireAuth, async (req, res) => {
  const { postId } = DeletePostParams.parse(req.params);
  await db.delete(postsTable).where(eq(postsTable.id, postId));
  res.status(204).send();
});

router.post("/posts/:postId/like", requireAuth, async (req, res) => {
  const { postId } = LikePostParams.parse(req.params);

  const [post] = await db
    .update(postsTable)
    .set({ likeCount: sql`${postsTable.likeCount} + 1` })
    .where(eq(postsTable.id, postId))
    .returning();

  if (!post) {
    res.status(404).json({ error: "Post not found" });
    return;
  }

  res.json({ liked: true, likeCount: post.likeCount });
});

export default router;
