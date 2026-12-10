import { PlaylistTrack } from "../interfaces/playlistTracks/playlistTracks";

export function isValidPlaylistTrack(ATrack: PlaylistTrack): boolean {
    if (!ATrack || typeof ATrack.playlist_id !== "string" || typeof ATrack.track_id !== "string") {
        return false;
    }
    return ATrack.playlist_id.trim().length > 0 && ATrack.track_id.trim().length > 0;
}