import { Router } from "express";
import { db, postsTable, commentsTable } from "@workspace/db";
import {
  ListCommentsParams,
  CreateCommentBody,
  CreateCommentParams,
  LikeCommentParams,
} from "@workspace/api-zod";
import { eq, asc, sql } from "drizzle-orm";
import { randomBytes } from "crypto";
import { requireAuth } from "../middlewares/requireAuth";

const router = Router();

function generateAnonHandle(): string {
  const adjectives = ["ghost", "shadow", "void", "echo", "phantom", "specter", "mist", "cipher", "veil", "null"];
  const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
  const hex = randomBytes(2).toString("hex");
  return `${adj}_${hex}`;
}

router.get("/posts/:postId/comments", async (req, res) => {
  const { postId } = ListCommentsParams.parse(req.params);

  const comments = await db
    .select()
    .from(commentsTable)
    .where(eq(commentsTable.postId, postId))
    .orderBy(asc(commentsTable.createdAt));

  res.json(comments);
});

router.post("/posts/:postId/comments", requireAuth, async (req, res) => {
  const { postId } = CreateCommentParams.parse(req.params);
  const body = CreateCommentBody.parse(req.body);
  const anonHandle = generateAnonHandle();

  const [comment] = await db
    .insert(commentsTable)
    .values({ postId, content: body.content, anonHandle })
    .returning();

  await db
    .update(postsTable)
    .set({ commentCount: sql`${postsTable.commentCount} + 1` })
    .where(eq(postsTable.id, postId));

  res.status(201).json(comment);
});

router.post("/comments/:commentId/like", requireAuth, async (req, res) => {
  const { commentId } = LikeCommentParams.parse(req.params);

  const [comment] = await db
    .update(commentsTable)
    .set({ likeCount: sql`${commentsTable.likeCount} + 1` })
    .where(eq(commentsTable.id, commentId))
    .returning();

  if (!comment) {
    res.status(404).json({ error: "Comment not found" });
    return;
  }

  res.json({ liked: true, likeCount: comment.likeCount });
});

export default router;
