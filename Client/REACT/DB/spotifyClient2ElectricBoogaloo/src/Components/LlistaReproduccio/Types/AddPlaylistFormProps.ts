import type { Playlist } from "../../../APIManagement/Playlists/Interface/PlaylistCreate";

export interface AddPlaylistFormProps {

    submit: (t: Playlist) => void;
    playlist?: Playlist;
}