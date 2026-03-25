import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import openaiConversationsRouter from "./openai-conversations.js";
import contentRouter from "./content.js";
import safetyRouter from "./safety.js";
import adminRouter from "./admin.js";
import chatRouter from "./chat.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use(chatRouter);
router.use("/openai", openaiConversationsRouter);
router.use(contentRouter);
router.use(safetyRouter);
router.use(adminRouter);

export default router;
