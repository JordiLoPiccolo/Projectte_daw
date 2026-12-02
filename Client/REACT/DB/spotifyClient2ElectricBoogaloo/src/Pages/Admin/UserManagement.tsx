import { useEffect, useState } from "react";
import { ENV } from "../../Config/env";
import type { GETCountry } from "../../APIManagement/Country/interfaces/Country";
import type { GETUser } from "../../APIManagement/Users/Interfaces/User";
import type { User } from "../../Model/User";


type FormMode =
    | { mode: "none" };

const ArtistManagement = () => {
    const [users, setUsers] = useState<GETUser[]>([]);
    const [countries, setCountries] = useState<GETCountry[]>([]);
    const [formMode, setFormMode] = useState<FormMode>({ mode: "none" });
    const [error, setError] = useState("");


    async function carregarDades() {
        const [UsersResponse, countriesResponse] = await Promise.all([
            fetch(`${ENV.API_BASE_URL}/users`),
            fetch(`${ENV.API_BASE_URL}/countries`)
        ]);

        if (!UsersResponse.ok || !countriesResponse.ok) {
            throw new Error("No s'han pogut carregar els users o els països.");
        }

        const UserList: GETUser[] = await UsersResponse.json() as GETUser[];
        const countryList: GETCountry[] = await countriesResponse.json() as GETCountry[];
        setUsers(UserList);
        setCountries(countryList);
    }

    useEffect(() => {
        carregarDades().catch((loadError: unknown) => {
            setError(loadError instanceof Error ? loadError.message : "Error carregant les dades.");
        });
    }, []);

async function erase(t: User) {
        await DeleteUser(t);
        await carregarDades();
    }

    return (
        <main>
            <h1>Gestió d'Artistes</h1>
            {error && <p role="alert">{error}</p>}

            {users.length > 0 ? (
                <table>
                    <thead>
                        <tr>
                            <th>email</th>
                            <th>País</th>
                            <th></th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map((user) => (
                            <tr key={user.id}>
                                <td>{user.email}</td>
                               
                                <td>
                                    {countries.find((country) => country.id === user.country_id)?.name
                                        ?? user.country_id}
                                </td>
                                <td><button onClick={() => erase(user)}>Borra</button></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            ) : (
                <p>No hi ha Users.</p>
            )}
        </main>
    );
};

export default ArtistManagement;