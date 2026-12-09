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

  

export default PlayListManagement;