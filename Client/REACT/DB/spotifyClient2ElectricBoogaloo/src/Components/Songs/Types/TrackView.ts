import type { Like } from "../../../Model/Like";
import type { GETTrack } from "../../../APIManagement/Tracks/Interfaces/Track";

export interface TrackView extends GETTrack {
    likes: Like;
    reproduccions: number;
}