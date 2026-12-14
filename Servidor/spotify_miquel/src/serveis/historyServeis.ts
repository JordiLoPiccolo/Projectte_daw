import { randomUUID } from "crypto";
import { ConnectionPool, IResult } from "mssql";
import { getConnection } from "../config/database";
import sql from "mssql";
import { ErrorService } from "../interfaces/error/errorService";
import { SuccessService } from "../interfaces/error/successService";
import { PutSuccessService } from "../interfaces/error/putSuccesService";
import { DeleteSuccessService } from "../interfaces/error/deleteSuccesService";
import { HistoryBD } from "../interfaces/history/historyBD";
import { histories } from "../data/history/data.history";
import { History } from "../interfaces/history/history";
import { isValidHistory } from "../validators/historyValidator";

export interface HistoryView {
    user_id: string;
    user_email: string;
    track_id: string;
    track_title: string;
    artist_name: string | null;
}

export async function getAllHistories(userId?: string): Promise<HistoryView[]> {
    const pool: ConnectionPool = await getConnection();
    const request: sql.Request = pool.request();
    let queryText = `SELECT h.user_id, u.email AS user_email, h.track_id,
        t.title AS track_title, a.name AS artist_name
        FROM [History] h
        INNER JOIN [User] u ON u.id = h.user_id
        INNER JOIN Track t ON t.id = h.track_id
        LEFT JOIN Artist a ON a.id = t.artist_id`;

    if (userId) {
        queryText += " WHERE h.user_id = @user_id";
        request.input("user_id", sql.UniqueIdentifier, userId);
    }

    const result: IResult<HistoryView> = await request.query(queryText);
    return result.recordset;
}

export function getHistoryById(id: string): HistoryBD | undefined {

    return histories.find(
        (c: HistoryBD) => { return c.id === id }
    );

}

export function createHistory(history: History): SuccessService | ErrorService {



    if (!isValidHistory(history)) {
        return { success: false, code: 400, message: "fuck you" };
    }

    // les correctes son dades
    const uuid: string = randomUUID();

    const historyRecord: HistoryBD = {
        id: uuid,
        user: history.user.trim().replace(/\s+/g, " "),
        track: history.track.trim().replace(/\s+/g, " "),
        data: new Date(),

    };
    histories.push(historyRecord);

    return { success: true, data: 0, code: 201 };


}

export function putHistory(history: HistoryBD, id: string | string[]): PutSuccessService<HistoryBD> | ErrorService {
    if (!isValidHistory(history)) {
        return { success: false, code: 400, message: "adeu" };
    }


    const index: number = histories.findIndex(
        (t: HistoryBD) => { return t.id === id }
    );

    if (index === -1) {
        return { success: false, code: 404, message: `Pais invalid, com tu.` };
    }

    const historyBD: HistoryBD = {
        id: id as string,
        user: history.user.trim().replace(/\s+/g, " "),
        track: history.track.trim().replace(/\s+/g, " "),
        data: new Date(),

    };

    return { success: true, data: 0, code: 201 };
}

export function deleteHistory(id: string | string[]): DeleteSuccessService | ErrorService {

    const index: number = histories.findIndex(
        (t: HistoryBD) => { return t.id === id }
    );
    if (index === -1) {
        return { success: false, code: 404, message: `History ${id} not found lol` };
    }

    return { success: true, code: 204 }

}

export async function addTrackUserHistory(historyTrack: History): Promise<SuccessService | ErrorService> {

    if (!isValidHistory(historyTrack)) {
        return { success: false, code: 400, message: "fuck you" };
    }

    const pool: ConnectionPool = await getConnection();
    const request: sql.Request = pool.request();
    const queryText: string = `INSERT INTO History(user_id,track_id) 
        VALUES(@user_id,@track_id)`;
    
    request.input("user_id", sql.UniqueIdentifier, historyTrack.user);
    request.input("track_id", sql.UniqueIdentifier, historyTrack.track);


    const result: IResult<number> = await request.query(queryText);

    return { success: true, data: result.rowsAffected[0], code: 201 };


}


