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

interface UserPlaylistManagementProps {
    userId: string;
}

const UserPlaylistManagement = ({ userId }: UserPlaylistManagementProps) => {
    const [users, setUsers] = useState<GETUser[]>([]);
    const [selectedUserId, setSelectedUserId] = useState(userId);
    const [playlists, setPlaylists] = useState<GETPlaylist[]>([]);
    const [playlistTracks, setPlaylistTracks] = useState<GETPlaylistTracks[]>([]);
    const [tracks, setTracks] = useState<GETTrack[]>([]);
    const [formMode, setFormMode] = useState<FormMode>({ mode: "none" });
    const [error, setError] = useState("");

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
            userList.some((user) => user.id === userId)
                ? userId
                : userList.some((user) => user.id === currentUserId)
                    ? currentUserId
                    : userList[0]?.id ?? ""
        );
    }

    useEffect(() => {
        carregarDades().catch((loadError: unknown) => {
            setError(loadError instanceof Error ? loadError.message : "Error carregant les dades.");
        });
    }, []);

    useEffect(() => {
        if (users.some((user) => user.id === userId)) {
            setSelectedUserId(userId);
        }
    }, [userId, users]);

  

    async function save(title: string, userId: string, playlistId?: string) {
        const response = await fetch(
            playlistId
                ? `${ENV.API_BASE_URL}/playlists/${playlistId}`
                : `${ENV.API_BASE_URL}/playlists`,
            {
                method: playlistId ? "PUT" : "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ title, user_id: userId })
            }
        );

        if (!response.ok) {
            const details = await response.text();
            throw new Error(details || "No s'ha pogut desar la playlist.");
        }

        await carregarDades();
        setFormMode({ mode: "none" });
        setError("");
    }

    async function erasePlaylist(playlist: GETPlaylist) {
        const relatedTracks = playlistTracks.filter((item) => item.playlist_id === playlist.id);
        for (const playlistTrack of relatedTracks) {
            const trackResponse = await fetch(
                `${ENV.API_BASE_URL}/playlistTracks/${playlistTrack.playlist_id}/${playlistTrack.track_id}`,
                {
                    method: "DELETE"
                }
            );
            if (!trackResponse.ok) {
                const details = await trackResponse.text();
                throw new Error(details || "No s'ha pogut buidar la playlist.");
            }
        }

        const response = await fetch(`${ENV.API_BASE_URL}/playlists/${playlist.id}`, { method: "DELETE" });
        if (!response.ok) {
            const details = await response.text();
            throw new Error(details || "No s'ha pogut eliminar la playlist.");
        }

        await carregarDades();
        setError("");
    }
    async function erasePlaylistTrack(playlistTrack: GETPlaylistTracks) {
        const response = await fetch(
            `${ENV.API_BASE_URL}/playlistTracks/${playlistTrack.playlist_id}/${playlistTrack.track_id}`,
            {
                method: "DELETE"
            }
        );
        if (!response.ok) {
            const details = await response.text();
            throw new Error(details || "No s'ha pogut eliminar la cançó de la playlist.");
        }

        await carregarDades();
        setError("");
    }

    async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        const title = String(formData.get("title") ?? "").trim();
        const userId = formMode.mode === "edit" ? formMode.playlist.user_id : selectedUserId;

        try {
            await save(title, userId, formMode.mode === "edit" ? formMode.playlist.id : undefined);
        } catch (saveError: unknown) {
            setError(saveError instanceof Error ? saveError.message : "Error desant la playlist.");
        }
    }

    const userPlaylists = playlists.filter((playlist) => playlist.user_id === selectedUserId);

    
    return (
        <main>
            <h1>Gestió de les meves playlists</h1>
            {error && <p role="alert">{error}</p>}

            <label>
                Usuari:
                <select
                    value={selectedUserId}
                    onChange={(event) => {
                        setSelectedUserId(event.target.value);
                        setFormMode({ mode: "none" });
                        setError("");
                    }}
                    disabled={users.length === 0}
                >
                    {users.length === 0 && <option value="">No hi ha usuaris</option>}
                    {users.map((user) => (
                        <option key={user.id} value={user.id}>{user.email}</option>
                    ))}
                </select>
            </label>

            {userPlaylists.length > 0 ? (
                <section>
                    {userPlaylists.map((playlist) => {
                        const playlistSongs = playlistTracks.filter(
                            (playlistTrack) => playlistTrack.playlist_id === playlist.id
                        );

                        return (
                            <article key={playlist.id}>
                                <h2>{playlist.title}</h2>
                                <button type="button" onClick={() => {
                                    setFormMode({ mode: "edit", playlist });
                                    setError("");
                                }}>
                                    Edita
                                </button>
                                <button type="button" onClick={() => {
                                    erasePlaylist(playlist).catch((deleteError: unknown) => {
                                        setError(deleteError instanceof Error
                                            ? deleteError.message
                                            : "Error eliminant la playlist.");
                                    });
                                }}>
                                    Elimina playlist
                                </button>
                                {playlistSongs.length > 0 ? (
                                    <ul>
                                        {playlistSongs.map((playlistTrack) => {
                                            const track = tracks.find((item) => item.id === playlistTrack.track_id);
                                            return (
                                                <li key={playlistTrack.track_id}>
                                                    <span>{track?.title ?? playlistTrack.track_id}</span>
                                                    <button type="button" onClick={() => {
                                                        erasePlaylistTrack(playlistTrack).catch((deleteError: unknown) => {
                                                            setError(deleteError instanceof Error
                                                                ? deleteError.message
                                                                : "Error eliminant la cançó.");
                                                        });
                                                    }}>
                                                        Elimina de la playlist
                                                    </button>
                                                </li>
                                            );
                                        })}
                                    </ul>
                                ) : (
                                    <p>Aquesta playlist encara no té cançons.</p>
                                )}
                            </article>
                        );
                    })}
                </section>
            ) : (
                <p>Aquest usuari encara no té playlists.</p>
            )}

            {formMode.mode !== "none" ? (
                <>
                    <h2>{formMode.mode === "edit" ? "Editar playlist" : "Crear playlist"}</h2>
                    <form onSubmit={handleSubmit}>
                        <label>
                            Títol:
                            <input
                                type="text"
                                name="title"
                                defaultValue={formMode.mode === "edit" ? formMode.playlist.title : ""}
                                required
                            />
                        </label>
                        <button type="submit">Desa</button>
                        <button type="button" onClick={() => setFormMode({ mode: "none" })}>
                            Cancel·la
                        </button>
                    </form>
                </>
            ) : (
                <button
                    type="button"
                    disabled={!selectedUserId}
                    onClick={() => {
                        setFormMode({ mode: "new" });
                        setError("");
                    }}
                >
                    Crea playlist
                </button>
            )}
        </main>
    );
};

export default UserPlaylistManagement;