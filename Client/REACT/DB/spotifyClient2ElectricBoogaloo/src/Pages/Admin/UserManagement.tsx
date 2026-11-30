import { useEffect, useState, type SubmitEvent } from "react";
import { ENV } from "../../Config/env";

interface UserRecord {
    id: string;
    email: string;
    country_id: string;
}

interface Country {
    id: string;
    name: string;
}

interface UserForm {
    email: string;
    country: string;
}

type FormMode =
    | { mode: "none" }
    | { mode: "new" }
    | { mode: "edit"; user: UserRecord };

const UserManagement = () => {
    const [users, setUsers] = useState<UserRecord[]>([]);
    const [countries, setCountries] = useState<Country[]>([]);
    const [formMode, setFormMode] = useState<FormMode>({ mode: "none" });
    const [error, setError] = useState("");


    async function carregarDades() {
        const [usersResponse, countriesResponse] = await Promise.all([
            fetch(`${ENV.API_BASE_URL}/users`),
            fetch(`${ENV.API_BASE_URL}/countries`)
        ]);

        if (!usersResponse.ok || !countriesResponse.ok) {
            throw new Error("No s'han pogut carregar els usuaris o els països.");
        }

        const userList: UserRecord[] = await usersResponse.json() as UserRecord[];
        const countryList: Country[] = await countriesResponse.json() as Country[];
        setUsers(userList);
        setCountries(countryList);
    }

    useEffect(() => {
        carregarDades().catch((loadError: unknown) => {
            setError(loadError instanceof Error ? loadError.message : "Error carregant les dades.");
        });
    }, []);

    function edit(user: UserRecord) {
        setFormMode({ mode: "edit", user });
        setError("");
    }

    async function save(user: UserForm) {
        const isEditing = formMode.mode === "edit";
        const url = isEditing
            ? `${ENV.API_BASE_URL}/users/${formMode.user.id}`
            : `${ENV.API_BASE_URL}/users`;
        const response = await fetch(url, {
            method: isEditing ? "PUT" : "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(user)
        });

        if (!response.ok) {
            const details = await response.text();
            throw new Error(details || "No s'ha pogut desar l'usuari.");
        }

        await carregarDades();
        setFormMode({ mode: "none" });
        setError("");
    }

    async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        const user: UserForm = {
            email: String(formData.get("email") ?? "").trim(),
            country: String(formData.get("country") ?? "")
        };

        try {
            await save(user);
        } catch (saveError: unknown) {
            setError(saveError instanceof Error ? saveError.message : "Error desant l'usuari.");
        }
    }

    return (
        <main>
            <h1>Gestió d'usuaris</h1>
            {error && <p role="alert">{error}</p>}

            {users.length > 0 ? (
                <table>
                    <thead>
                        <tr>
                            <th>Email</th>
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
                                <td><button onClick={() => edit(user)}>Edita</button></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            ) : (
                <p>No hi ha usuaris.</p>
            )}

            {formMode.mode !== "none" ? (
                <>
                    <h2>{formMode.mode === "edit" ? "Editar usuari" : "Afegir usuari"}</h2>
                    <form onSubmit={handleSubmit}>
                        <p>
                            <label>
                                Email:
                                <input
                                    type="email"
                                    name="email"
                                    defaultValue={formMode.mode === "edit" ? formMode.user.email : ""}
                                    required
                                />
                            </label>
                        </p>
                        <p>
                            <label>
                                País:
                                <select
                                    name="country"
                                    defaultValue={formMode.mode === "edit" ? formMode.user.country_id : ""}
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
                    Afegeix usuari
                </button>
            )}
        </main>
    );
};

export default UserManagement;