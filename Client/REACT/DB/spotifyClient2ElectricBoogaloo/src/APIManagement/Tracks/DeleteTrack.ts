import { ENV } from "../../Config/env";
import type { TrackCreate } from "./Interfaces/TrackCreate";


export async function DeleteTrack(newTrack: TrackCreate, id: string) {

    const response: Response = await fetch(`${ENV.API_BASE_URL}/tracks/${id}`, {
        method: "DELETE",
        headers: {
            "Content-type": "application/json"
        },
        body: JSON.stringify(newTrack)
    });

    if (!response.ok) {
        return false;
    };
   
};
