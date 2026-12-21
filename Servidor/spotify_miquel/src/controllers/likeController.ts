import { Request, Response } from "express";
import { Like } from "../interfaces/like/like";
import { LikeSummary, addLike, getLikesByUser, removeLike } from "../serveis/likeServeis";

export async function getLikesController(req: Request, res: Response): Promise<Response> {
    const userId = req.query.user_id;
    if (typeof userId !== "string" || userId.trim().length === 0) {
        return res.status(400).json({ message: "A valid user_id is required" });
    }

    const likes: LikeSummary[] = await getLikesByUser(userId);
    return res.status(200).json(likes);
}
