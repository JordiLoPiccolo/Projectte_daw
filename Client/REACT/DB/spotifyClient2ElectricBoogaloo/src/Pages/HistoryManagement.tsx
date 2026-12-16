import { useEffect, useState } from "react";
import type { GETHistory } from "../APIManagement/History/Interfaces/History";
import { ENV } from "../Config/env";

interface HistoryManagementProps {
    userId?: string;
}

const HistoryManagement = ({ userId }: HistoryManagementProps) => {
    const [history, setHistory] = useState<GETHistory[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function loadHistory() {
            setLoading(true);
            setError(null);
            try {
                const query = userId ? `?user_id=${encodeURIComponent(userId)}` : "";
                const response = await fetch(`${ENV.API_BASE_URL}/histories${query}`);
                if (!response.ok) {
                    throw new Error("No s'ha pogut carregar l'historial.");
                }

                setHistory(await response.json() as GETHistory[]);
            } catch (loadError: unknown) {
                setError(loadError instanceof Error ? loadError.message : "Error carregant l'historial.");
            } finally {
                setLoading(false);
            }
        }

        void loadHistory();
    }, [userId]);

    return (
        <main>
            <h1>{userId ? "El meu historial" : "Historial de tots els usuaris"}</h1>
            {loading && <p>Carregant historial...</p>}
            {error && <p role="alert">{error}</p>}
            {!loading && !error && history.length === 0 && <p>No hi ha cançons a l'historial.</p>}
            {!loading && !error && history.length > 0 && (
                <table>
                    <thead>
                        <tr>
                            {!userId && <th>Usuari</th>}
                            <th>Cançó</th>
                            <th>Artista</th>
                        </tr>
                    </thead>
                    <tbody>
                        {history.map((entry, index) => (
                            <tr key={`${entry.user_id}-${entry.track_id}-${index}`}>
                                {!userId && <td>{entry.user_email}</td>}
                                <td>{entry.track_title}</td>
                                <td>{entry.artist_name ?? "Artista desconegut"}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </main>
    );
};
;


export default HistoryManagement;
