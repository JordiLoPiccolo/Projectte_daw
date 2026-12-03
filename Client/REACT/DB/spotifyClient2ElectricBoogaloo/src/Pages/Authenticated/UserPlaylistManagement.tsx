import { useEffect, useState, type SubmitEvent } from "react";
import type { GETPlaylist } from "../../APIManagement/Playlists/Interface/Playlist";
import type { GETPlaylistTracks } from "../../APIManagement/PlaylistTrack/Interface/PlaylistTrack";
import type { GETTrack } from "../../APIManagement/Tracks/Interfaces/Track";
import type { GETUser } from "../../APIManagement/Users/Interfaces/User";
import { ENV } from "../../Config/env";

type FormMode =
    | { mode: "none" }
    | { mode: "new" }
    | { mode: "edit"; playlist: GETPlaylist };

const UserPlaylistManagement = () => {
    const [users, setUsers] = useState<GETUser[]>([]);
    const [selectedUserId, setSelectedUserId] = useState("");
    const [playlists, setPlaylists] = useState<GETPlaylist[]>([]);
    const [playlistTracks, setPlaylistTracks] = useState<GETPlaylistTracks[]>([]);
    const [tracks, setTracks] = useState<GETTrack[]>([]);
    const [formMode, setFormMode] = useState<FormMode>({ mode: "none" });
   

    async function carregarDades() {
        const [usersResponse, playlistsResponse, playlistTracksResponse, tracksResponse] = await Promise.all([
            fetch(`${ENV.API_BASE_URL}/users`),
            fetch(`${ENV.API_BASE_URL}/playlists`),
            fetch(`${ENV.API_BASE_URL}/playlistTracks`),
            fetch(`${ENV.API_BASE_URL}/tracks`)
        ]);

        if (!usersResponse.ok || !playlistsResponse.ok || !playlistTracksResponse.ok || !tracksResponse.ok) {
            throw new Error("No s'han pogut carregar les dades de les playlists.");
        }

        const [userList, playlistList, playlistTrackList, trackList] = await Promise.all([
            usersResponse.json() as Promise<GETUser[]>,
            playlistsResponse.json() as Promise<GETPlaylist[]>,
            playlistTracksResponse.json() as Promise<GETPlaylistTracks[]>,
            tracksResponse.json() as Promise<GETTrack[]>
        ]);

        setUsers(userList);
        setPlaylists(playlistList);
        setPlaylistTracks(playlistTrackList);
        setTracks(trackList);
        setSelectedUserId((currentUserId) =>
            userList.some((user) => user.id === currentUserId) ? currentUserId : userList[0]?.id ?? ""
        ); //aixo me l'ha fet la xateta gpteta
    }

    useEffect(() => {
        carregarDades().catch((loadError: unknown) => {
            setError(loadError instanceof Error ? loadError.message : "Error carregant les dades.");
        });
    }, []);


    function addSong() {
        setNewSong({ mode: "new" });
    }

    function edit(t: Track) {
        setNewSong({
            mode: "edit",
            song: t
        });
    }


    async function save(t: TrackCreate) {
        await PostTrack(t);
        await carregarDadesTrack();
        setNewSong({ mode: "none" });
    }

    async function update(t: TrackCreate) {
        const id = newSong.mode === "edit" ? newSong.song.id : "";
        await PutTrack(t, id);
        await carregarDadesTrack();
        setNewSong({ mode: "none" });
    }

    async function erase(t: Track) {
        await DeleteTrack(t);
        await carregarDadesTrack();
    }

    return (
        <>
            <main>
                <h1>Llistat de cancons</h1>

                {
                    tracks.length > 0 ?
                        <table>
                            <thead>
                                <title>List Songs</title>
                            </thead>
                            <tbody>
                                <ListSongs tracks={tracks} edit={edit} erase={(t) => erase(t)} onPlay={(selectedTrack) => getIncrementReproduction(selectedTrack.id)} setTrack={setTrack} />
                            </tbody>
                        </table>
                        : <></>
                }

            </main>
            {
                newSong.mode === "new" ?
                    <AddSongForm submit={(t) => save(t)} />
                    : newSong.mode === "edit" ?
                        <AddSongForm submit={(t) => update(t)} song={newSong.song} />

                        : <button onClick={addSong}>nove</button>

            }

        </>
    )
}

export default SongManagement;

export default UserPlaylistManagement;