import { Router, type IRouter } from "express";
import healthRouter from "./health";
import postsRouter from "./posts";
import commentsRouter from "./comments";
import feedRouter from "./feed";
import mediaRouter from "./media";

const router: IRouter = Router();

router.use(healthRouter);
router.use(postsRouter);
router.use(commentsRouter);
router.use(feedRouter);
router.use(mediaRouter);

export default router;
