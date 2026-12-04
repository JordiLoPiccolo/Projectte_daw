import { useEffect, useState, type SubmitEvent } from "react";
import { ENV } from "../../Config/env";
import type { GETArtist } from "../../APIManagement/Artists/Interface/Artist";
import type { TrackCreate } from "../../APIManagement/Tracks/Interfaces/TrackCreate";
import type { AddPlaylistFormProps } from "./Types/AddPlaylistFormProps";


onst AddPlaylistForm = (props: AddPlaylistFormProps) => {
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
        <>
            <h1>Afegir Canco</h1>
            <form onSubmit={handleSubmit}>
                <p>
                    <label>
                        Títol:
                        <input
                            type="text"
                            name="title"
                            defaultValue={props.song?.title}
                            required />
                    </label>
                </p>
                <p>
                    <label>
                        Duration:
                        <input
                            type="number"
                            name="duration"
                            defaultValue={props.song?.duration}
                            required />
                    </label>
                </p>

                <p>
                    <label>
                        Artista:
                        {
                            artists.length > 0
                                ?
                                <select
                                    name="artist"
                                    defaultValue={props.song?.artist_id}
                                    required >
                                    {
                                        artists.map(
                                            (a: GETArtist) => (
                                                <option key={a.id} value={a.id}>{a.name}</option>
                                            )
                                        )
                                    }
                                </select>
                                : <>Cagant els artistes</>
                        }
                        <button>Add</button>
                    </label>

                </p>
                <button type="submit">
                    Desa
                </button>
            </form>
        </>
    )
}
export default AddPlaylistForm;