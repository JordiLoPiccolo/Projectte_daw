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

export async function postLikeController(req: Request, res: Response): Promise<Response> {
    const like: Like = req.body;
    if (!like
        || typeof like.user_id !== "string"
        || like.user_id.trim().length === 0
        || typeof like.track_id !== "string"
        || like.track_id.trim().length === 0) {
        return res.status(400).json({ message: "A valid user_id and track_id are required" });
    }

    const savedLike: LikeSummary = await addLike(like);
    return res.status(200).json(savedLike);
}

export async function deleteLikeController(req: Request, res: Response): Promise<Response> {
    const { userId, trackId } = req.params;
    if (userId.length === 0 || trackId.length === 0) {
        return res.status(400).json({ message: "Valid user_id and track_id are required" });
    }

    const updatedLike: LikeSummary = await removeLike(userId, trackId);
    return res.status(200).json(updatedLike);
}
