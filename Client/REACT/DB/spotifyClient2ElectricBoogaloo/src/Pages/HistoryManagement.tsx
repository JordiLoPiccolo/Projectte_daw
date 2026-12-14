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

}


export default HistoryManagement;
