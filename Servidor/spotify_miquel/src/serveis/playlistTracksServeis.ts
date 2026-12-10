
import { ErrorService } from "../interfaces/error/errorService";
import { SuccessService } from "../interfaces/error/successService";
import { DeleteSuccessService } from "../interfaces/error/deleteSuccesService";
import { PutSuccessService } from "../interfaces/error/putSuccesService";
import { SelectSuccessService } from "../interfaces/error/SelectsuccessService";
import { PlaylistTrackBD } from "../interfaces/playlistTracks/playlistTracksBD";
import { PlaylistTrack } from "../interfaces/playlistTracks/playlistTracks";
import { isValidPlaylistTrack } from "../validators/playlistTrackValidator";
import  sql, { ConnectionPool, IResult }  from "mssql";
import { getConnection } from "../config/database";

export async function getAllPlaylistTracks(): Promise<PlaylistTrackBD[]> {
    const pool: ConnectionPool = await getConnection();
    const request: sql.Request = pool.request();

    const queryText: string = `Select * from PlaylistTracks`;

    const result: IResult<PlaylistTrackBD> = await request.query(queryText);

    return result.recordset;
}

export async function getPlaylistTrackById(id: string
): Promise<SelectSuccessService<PlaylistTrackBD> | ErrorService> {

    const pool: ConnectionPool = await getConnection();
    const request: sql.Request = pool.request();

    const queryText: string = `Select * from PlaylistTracks Where PlaylistTracks.id = @id`;
    request.input("id", sql.UniqueIdentifier, id);

    const result: IResult<PlaylistTrackBD> = await request.query(queryText);

    if (result.recordset.length === 0) {
        return {
            success: false,
            code: 404,
            message: "PlaylistTrack not found. fuck you"
        }
    }

    return {
        success: true,
        code: 200,
        data: result.recordset[0]
    };



}

export async function createPlaylistTrack(playlist: PlaylistTrack): Promise<SuccessService | ErrorService> {

    if (!isValidPlaylistTrack(playlist)) {
        return { success: false, code: 400, message: "fuck you" };
    }
    const pool: ConnectionPool = await getConnection();
    const request: sql.Request = pool.request();
    const queryText: string = `INSERT INTO PlaylistTracks(playlist_id,track_id)
        VALUES(@playlist_id,@track_id)`;

    request.input("playlist_id", sql.UniqueIdentifier, playlist.playlist_id);
    request.input("track_id", sql.UniqueIdentifier, playlist.track_id);

    const result: IResult<number> = await request.query(queryText);

    return { success: true, data: result.rowsAffected[0], code: 201 };


}

export async function putPlaylistTrack(playlist: PlaylistTrackBD, id: string | string[]): Promise<PutSuccessService<Response>| ErrorService> {
    if (!isValidPlaylistTrack(playlist)) {
        return { success: false, code: 400, message: "fuck you" };
    }

   

    const pool: ConnectionPool = await getConnection();
    const request: sql.Request = pool.request();
    const queryText: string = `UPDATE PlaylistTracks
        SET playlist_id=@playlist_id, track_id=@track_id
        WHERE PlaylistTracks.id=@id`;

    request.input("playlist_id", sql.UniqueIdentifier, playlist.playlist_id);
    request.input("track_id", sql.UniqueIdentifier, playlist.track_id);
    request.input("id", sql.UniqueIdentifier, id);

    const result: IResult<number> = await request.query(queryText);

    if (result.rowsAffected[0] === 0) {
        return {
            success: false,
            code: 404,
            message: "PlaylistTrack not found. fuck you"
        }
    }
    return { success: true, data: result.rowsAffected[0], code: 200 };
}

export async function deletePlaylistTrackByIds(
    playlistId: string,
    trackId: string
): Promise<DeleteSuccessService | ErrorService> {
    const pool: ConnectionPool = await getConnection();
    const request: sql.Request = pool.request();

    const queryText: string = `DELETE FROM PlaylistTracks
        WHERE playlist_id = @playlistId AND track_id = @trackId`;
    request.input("playlistId", sql.UniqueIdentifier, playlistId);
    request.input("trackId", sql.UniqueIdentifier, trackId);

    const result: IResult<PlaylistTrackBD> = await request.query(queryText);

    if (result.rowsAffected[0] === 0) {
        return {
            success: false,
            code: 404,
            message: "Playlist track not found"
        };
    }

    return {
        success: true,
        code: 204
    };
}

