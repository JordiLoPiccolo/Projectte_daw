import { randomUUID } from "crypto";
import { ConnectionPool, IResult } from "mssql";
import sql from "mssql";
import { getConnection } from "../config/database";
import { Like } from "../interfaces/like/like";
import { LikeBD } from "../interfaces/like/likeBD";

export interface LikeSummary {
    track_id: string;
    like: boolean;
    totalLikes: number;
}

export async function getLikesByUser(userId: string): Promise<LikeSummary[]> {
    const pool: ConnectionPool = await getConnection();
    const request: sql.Request = pool.request();
    const queryText = `SELECT t.id AS track_id,
        CAST(MAX(CASE WHEN l.user_id = @user_id THEN 1 ELSE 0 END) AS bit) AS [like],
        COUNT(l.id) AS totalLikes
        FROM Track t
        LEFT JOIN [dbo].[Likes] l ON l.track_id = t.id
        GROUP BY t.id`;

    request.input("user_id", sql.UniqueIdentifier, userId);

    const result: IResult<LikeSummary> = await request.query(queryText);
    return result.recordset;
}

export async function addLike(like: Like): Promise<LikeSummary> {
    const likeRecord: LikeBD = { ...like, id: randomUUID() };
    const pool: ConnectionPool = await getConnection();
    const request: sql.Request = pool.request();
    const queryText = `MERGE [dbo].[Likes] WITH (HOLDLOCK) AS target
        USING (SELECT @id AS id, @user_id AS user_id, @track_id AS track_id) AS source
        ON target.user_id = source.user_id AND target.track_id = source.track_id
        WHEN NOT MATCHED THEN
            INSERT (id, user_id, track_id)
            VALUES (source.id, source.user_id, source.track_id);
        SELECT @track_id AS track_id,
            CAST(CASE WHEN EXISTS (
                SELECT 1 FROM [dbo].[Likes]
                WHERE user_id = @user_id AND track_id = @track_id
            ) THEN 1 ELSE 0 END AS bit) AS [like],
            COUNT(id) AS totalLikes
        FROM [dbo].[Likes]
        WHERE track_id = @track_id`;

    request.input("id", sql.UniqueIdentifier, likeRecord.id);
    request.input("user_id", sql.UniqueIdentifier, likeRecord.user_id);
    request.input("track_id", sql.UniqueIdentifier, likeRecord.track_id);

    const result: IResult<LikeSummary> = await request.query(queryText);
    return result.recordset[0];
}

export async function removeLike(userId: string | string[], trackId: string | string[]): Promise<LikeSummary> {
    const pool: ConnectionPool = await getConnection();
    const request: sql.Request = pool.request();
    const queryText = `DELETE FROM [dbo].[Likes]
        WHERE user_id = @user_id AND track_id = @track_id;
        SELECT @track_id AS track_id,
            CAST(CASE WHEN EXISTS (
                SELECT 1 FROM [dbo].[Likes]
                WHERE user_id = @user_id AND track_id = @track_id
            ) THEN 1 ELSE 0 END AS bit) AS [like],
            COUNT(id) AS totalLikes
        FROM [dbo].[Likes]
        WHERE track_id = @track_id`;

    request.input("user_id", sql.UniqueIdentifier, userId);
    request.input("track_id", sql.UniqueIdentifier, trackId);

    const result: IResult<LikeSummary> = await request.query(queryText);
    return result.recordset[0];
}

