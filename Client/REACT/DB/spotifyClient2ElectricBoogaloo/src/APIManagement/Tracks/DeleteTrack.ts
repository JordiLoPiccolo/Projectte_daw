import { ENV } from "../../Config/env";
import type { Track } from "../../Model/Track";
import type { TrackCreate } from "./Interfaces/TrackCreate";


export async function DeleteTrack(newTrack: Track) {

    const response: Response = await fetch(`${ENV.API_BASE_URL}/tracks/${newTrack.id}`, {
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
