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

}


export default HistoryManagement;
