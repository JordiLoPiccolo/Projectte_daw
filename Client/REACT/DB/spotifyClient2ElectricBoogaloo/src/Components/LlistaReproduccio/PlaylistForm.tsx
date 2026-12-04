import { useEffect, useState, type SubmitEvent } from "react";
import { ENV } from "../../Config/env";

import type { AddPlaylistFormProps } from "./Types/AddPlaylistFormProps";
import type { GETUser } from "../../APIManagement/Users/Interfaces/User";
import type { Playlist } from "../../APIManagement/Playlists/Interface/PlaylistCreate";


const AddPlaylistForm = (props: AddPlaylistFormProps) => {
    const [users, setUsers] = useState<GETUser[]>([]);
    const [selectedUserId, setSelectedUserId] = useState(props.playlist?.user_id ?? "");
    const [loadingUsers, setLoadingUsers] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        async function loadUsers() {
            try {
                const response = await fetch(`${ENV.API_BASE_URL}/users`);
                if (!response.ok) {
                    throw new Error("No s'han pogut carregar els usuaris.");
                }

                const userList = await response.json() as GETUser[];
                setUsers(userList);
                setSelectedUserId(props.playlist?.user_id ?? userList[0]?.id ?? "");
            } catch (loadError: unknown) {
                setError(loadError instanceof Error ? loadError.message : "Error carregant els usuaris.");
            } finally {
                setLoadingUsers(false);
            }
        }

        void loadUsers();
    }, [props.playlist?.user_id]);

    async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        const playlist: Playlist = {
            title: String(formData.get("title") ?? "").trim(),
            user_id: selectedUserId
        };

        setSubmitting(true);
        setError("");
        try {
            await props.submit(playlist);
        } catch (submitError: unknown) {
            setError(submitError instanceof Error ? submitError.message : "No s'ha pogut desar la playlist.");
        } finally {
            setSubmitting(false);
        }
    }
    return (
        <section>
            <h1>{props.playlist ? "Editar playlist" : "Afegir playlist"}</h1>
            {error && <p role="alert">{error}</p>}
            <form onSubmit={handleSubmit}>
                <p>
                    <label>
                        Títol:
                        <input
                            type="text"
                            name="title"
                            defaultValue={props.playlist?.title ?? ""}
                            required
                        />
                    </label>
                </p>
                <p>
                    <label>
                        Usuari:
                        <select
                            name="user_id"
                            value={selectedUserId}
                            onChange={(event) => setSelectedUserId(event.target.value)}
                            disabled={loadingUsers || users.length === 0 || submitting}
                            required
                        >
                            {users.length === 0 && (
                                <option value="">
                                    {loadingUsers ? "Carregant usuaris..." : "No hi ha usuaris disponibles"}
                                </option>
                            )}
                            {users.map((user) => (
                                <option key={user.id} value={user.id}>{user.email}</option>
                            ))}
                        </select>
                    </label>
                </p>
                <button type="submit" disabled={loadingUsers || users.length === 0 || submitting}>
                    {submitting ? "Desant..." : "Desa"}
                </button>
            </form>
        </section>
    );
};

export default AddPlaylistForm;
