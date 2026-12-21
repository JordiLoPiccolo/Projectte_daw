import { Router } from "express";
import { deleteLikeController, getLikesController, postLikeController } from "../controllers/likeController";

export const likeRouter: Router = Router();

likeRouter.get("/", getLikesController);
likeRouter.post("/", postLikeController);
likeRouter.delete("/:userId/:trackId", deleteLikeController);
