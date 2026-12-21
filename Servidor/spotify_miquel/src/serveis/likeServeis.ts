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
