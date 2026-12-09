import { useEffect, useState } from "react";
import type { GETPlaylist } from "../../APIManagement/Playlists/Interface/Playlist";
import type { GETUser } from "../../APIManagement/Users/Interfaces/User";
import { ENV } from "../../Config/env";

const PlayListManagement = () => {
    const [playlists, setPlaylists] = useState<GETPlaylist[]>([]);
    const [users, setUsers] = useState<GETUser[]>([]);
    const [deletingPlaylistId, setDeletingPlaylistId] = useState<string | null>(null);

    async function carregarDades() {
        const [playlistsResponse, usersResponse] = await Promise.all([
            fetch(`${ENV.API_BASE_URL}/playlists`),
            fetch(`${ENV.API_BASE_URL}/users`)
        ]);

        if (!playlistsResponse.ok || !usersResponse.ok) {
            throw new Error("No s'han pogut carregar les playlists o els usuaris.");
        }

        const [playlistList, userList] = await Promise.all([
            playlistsResponse.json() as Promise<GETPlaylist[]>,
            usersResponse.json() as Promise<GETUser[]>
        ]);

        setPlaylists(playlistList);
        setUsers(userList);
    }

    useEffect(() => {
        carregarDades().catch((loadError: unknown) => {
            const message = loadError instanceof Error ? loadError.message : "Error carregant les dades.";
            console.error(message, loadError);
            window.alert(message);
        });
    }, []);

    async function eliminarPlaylist(playlist: GETPlaylist) {
        setDeletingPlaylistId(playlist.id);

        try {
            const response = await fetch(`${ENV.API_BASE_URL}/playlists/${playlist.id}`, {
                method: "DELETE"
            });

            if (!response.ok) {
                const details = await response.text();
                throw new Error(details || "No s'ha pogut eliminar la playlist.");
            }

            await carregarDades();
        } catch (deleteError: unknown) {
            const message = deleteError instanceof Error
                ? deleteError.message
                : "Error eliminant la playlist.";
            console.error(message, deleteError);
            window.alert(message);
        } finally {
            setDeletingPlaylistId(null);
        }
    }

    return (
        <main>
            <h1>Gestió de playlists</h1>

            {playlists.length > 0 ? (
                <table>
                    <thead>
                        <tr>
                            <th>Playlist</th>
                            <th>Usuari</th>
                            <th>Accions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {playlists.map((playlist) => (
                            <tr key={playlist.id}>
                                <td>{playlist.title}</td>
                                <td>
                                    {users.find((user) => user.id === playlist.user_id)?.email
                                        ?? playlist.user_id}
                                </td>
                                <td>
                                    <button
                                        type="button"
                                        onClick={() => eliminarPlaylist(playlist)}
                                        disabled={deletingPlaylistId !== null}
                                    >
                                        {deletingPlaylistId === playlist.id ? "Eliminant..." : "Elimina"}
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            ) : (
                <p>No hi ha playlists.</p>
            )}
        </main>
    );
};

export default PlayListManagement;