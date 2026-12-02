import { Artist } from "../interfaces/artist/artist";
import { maxArtist, maxTitol } from "../interfaces/track/trackConstants";
import { getCountryById } from "../serveis/countryServeis";

export async function isValidArtist(artist: Artist): Promise<boolean> {
    if (!artist) {
        return false;
    }
    console.log(artist);
    if (artist.pseudonym === null || artist.name === null || artist.country_id === null) {
        return false
    }

    const longArtistName: number = artist.pseudonym.length;
    const longRealName: number = artist.name.length;

    const dadesOK: boolean = longArtistName > 0 && longArtistName <= maxArtist
        && longRealName > 0 && longRealName <= maxTitol;

    if (!dadesOK) {
        return false;
    }

    const countryResult = await getCountryById(artist.country_id);
    return countryResult.success;
}
