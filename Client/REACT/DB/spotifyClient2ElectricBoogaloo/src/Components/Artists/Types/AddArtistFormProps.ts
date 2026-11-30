import type { ArtistCreate } from "../../../APIManagement/Artists/Interface/ArtistCreate";
import type { Artist } from "../../../Model/Artist";

export interface AddArtistFormProps {

    submit: (t: ArtistCreate) => void;
    artist?: Artist;
}