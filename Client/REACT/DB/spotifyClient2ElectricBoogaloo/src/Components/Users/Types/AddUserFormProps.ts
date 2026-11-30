import type { TrackCreate } from "../../../APIManagement/Tracks/Interfaces/TrackCreate";
+
import type { User } from "../../../Model/User";

export interface AddSongFormProps{

    submit: (t: UserCreate) => void;
    user?: User;
}