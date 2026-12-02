import { useEffect, useState, type SubmitEvent } from "react";
import { ENV } from "../../Config/env";
import type { GETCountry } from "../../APIManagement/Country/interfaces/Country";
import type { GETArtist } from "../../APIManagement/Artists/Interface/Artist";
import type { Artist } from "../../Model/Artist";


type FormMode =
    | { mode: "none" }
    | { mode: "new" }
    | { mode: "edit"; artist: GETArtist };

const ArtistManagement = () => {
    const [artists, setArtists] = useState<GETArtist[]>([]);
    const [countries, setCountries] = useState<GETCountry[]>([]);
    const [formMode, setFormMode] = useState<FormMode>({ mode: "none" });
    const [error, setError] = useState("");


    async function carregarDades() {
        const [artistsResponse, countriesResponse] = await Promise.all([
            fetch(`${ENV.API_BASE_URL}/artists`),
            fetch(`${ENV.API_BASE_URL}/countries`)
        ]);

        if (!artistsResponse.ok || !countriesResponse.ok) {
            throw new Error("No s'han pogut carregar els artistes o els països.");
        }

        const artistList: GETArtist[] = await artistsResponse.json() as GETArtist[];
        const countryList: GETCountry[] = await countriesResponse.json() as GETCountry[];
        setArtists(artistList);
        setCountries(countryList);
    }

    useEffect(() => {
        carregarDades().catch((loadError: unknown) => {
            setError(loadError instanceof Error ? loadError.message : "Error carregant les dades.");
        });
    }, []);

    function edit(artist: GETArtist) {
        setFormMode({ mode: "edit", artist: artist });
        setError("");
    }

    async function update(artist: Artist) {
        await save(artist);
    }

    async function save(artist: Artist) {
        const isEditing = formMode.mode === "edit";
        const url = isEditing
            ? `${ENV.API_BASE_URL}/artists/${formMode.artist.id}`
            : `${ENV.API_BASE_URL}/artists`;
        const response = await fetch(url, {
            method: isEditing ? "PUT" : "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(artist)
        });

        if (!response.ok) {
            const details = await response.text();
            throw new Error(details || "No s'ha pogut desar l'artista.");
        }

        await carregarDades();
        setFormMode({ mode: "none" });
        setError("");
    }
    async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        const artist: Artist = {
            name: String(formData.get("name") ?? "").trim(),
            pseudonym: String(formData.get("pseudonym") ?? "").trim(),
            country_id: String(formData.get("country") ?? "")
        };

        try {
            if (formMode.mode === "edit") await update(artist);
            else await save(artist);
        } catch (saveError: unknown) {
            setError(saveError instanceof Error ? saveError.message : "Error desant l'artist.");
        }
    }

    return (
        <main>
            <h1>Gestió d'Artistes</h1>
            {error && <p role="alert">{error}</p>}

            {artists.length > 0 ? (
                <table>
                    <thead>
                        <tr>
                            <th>Nom</th>
                            <th>Pseudonym</th>
                            <th>País</th>
                            <th></th>
                        </tr>
                    </thead>
                    <tbody>
                        {artists.map((artist) => (
                            <tr key={artist.id}>
                                <td>{artist.name}</td>
                                <td>{artist.pseudonym}</td>
                                <td>
                                    {countries.find((country) => country.id === artist.country_id)?.name
                                        ?? artist.country_id}
                                </td>
                                <td><button onClick={() => edit(artist)}>Edita</button></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            ) : (
                <p>No hi ha artist.</p>
            )}

            {formMode.mode !== "none" ? (
                <>
                    <h2>{formMode.mode === "edit" ? "Editar artist" : "Afegir artist"}</h2>
                    <form onSubmit={handleSubmit}>
                        <p>
                            <label>
                                Nom:
                                <input
                                    type="name"
                                    name="name"
                                    defaultValue={formMode.mode === "edit" ? formMode.artist.name : ""}
                                    required
                                />
                            </label>
                        </p>
                        <p>
                            <label>
                                Pseudonym:
                                <input
                                    type="name"
                                    name="pseudonym"
                                    defaultValue={formMode.mode === "edit" ? formMode.artist.pseudonym : ""}
                                    required
                                />
                            </label>
                        </p>
                        <p>
                            <label>
                                País:
                                <select
                                    name="country"
                                    defaultValue={formMode.mode === "edit" ? formMode.artist.country_id : ""}
                                    required
                                >
                                    <option value="" disabled>Selecciona un país</option>
                                    {countries.map((country) => (
                                        <option key={country.id} value={country.id}>{country.name}</option>
                                    ))}
                                </select>
                            </label>
                        </p>
                        <button type="submit">Desa</button>
                        <button type="button" onClick={() => setFormMode({ mode: "none" })}>
                            Cancel·la
                        </button>
                    </form>
                </>
            ) : (
                <button onClick={() => {
                    setFormMode({ mode: "new" });
                    setError("");
                }}>
                    Afegeix artista
                </button>
            )}
        </main>
    );
};

export default ArtistManagement;