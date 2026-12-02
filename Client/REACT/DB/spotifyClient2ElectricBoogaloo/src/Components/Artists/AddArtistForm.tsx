import { useEffect, useState, type SubmitEvent } from "react";
import { ENV } from "../../Config/env";
import type { GETCountry } from "../../APIManagement/Country/interfaces/Country";
import type { AddArtistFormProps } from "./Types/AddArtistFormProps";

import type { ArtistCreate } from "../../APIManagement/Artists/Interface/ArtistCreate";


const AddArtistForm = (props: AddArtistFormProps) => {

    const [countries, setCountry] = useState<GETCountry[]>([]);

    async function carregarDadesCountries() {

        const resposta: Response = await fetch(`${ENV.API_BASE_URL}/countries`);
        const listCountry: GETCountry[] = await resposta.json() as GETCountry[];
        setCountry(listCountry);
    }

    useEffect(
        () => {
            carregarDadesCountries();

        }, []
    );

    async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();

        const dades = new FormData(event.currentTarget);

        const artist: ArtistCreate = {
            name: String(dades.get("name") ?? "").trim(),
            pseudonym: String(dades.get("pseudonym") ?? "").trim(),
            country_id: String(dades.get("country") ?? "")
        };
        console.log(artist);

        await props.submit(artist);

    }

    return (
        <>
            <h1>Afegir Artista</h1>
            <form onSubmit={handleSubmit}>
                <p>
                    <label>
                        Nom:
                        <input
                            type="name"
                            name="name"
                            defaultValue={props.artist?.name}
                            required />
                    </label>
                </p>
                <p>
                    <label>
                        Pseudonym:
                        <input
                            type="pseudonym"
                            name="pseudonym"
                            defaultValue={props.artist?.pseudonym}
                            required />
                    </label>
                </p>
                <p>
                    <label>
                        Country:
                        {
                            countries.length > 0
                                ?
                                <select
                                    name="country"
                                    defaultValue={props.artist?.country_id}
                                    required >
                                    {
                                        countries.map(
                                            (a: GETCountry) => (
                                                <option key={a.id} value={a.id}>{a.name}</option>
                                            )
                                        )
                                    }
                                </select>
                                : <>Cagant els paisos</>
                        }
                        
                    </label>

                </p>
                <button type="submit">
                    Desa
                </button>
            </form>
        </>
    )
}
export default AddArtistForm;