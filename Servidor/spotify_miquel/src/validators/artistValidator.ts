import { Artist } from "../interfaces/artist/artist";
import { maxArtist, maxTitol } from "../interfaces/track/trackConstants";
import { getCountryById } from "../serveis/countryServeis";

export async function isValidArtist(artist: Artist):Promise<boolean> {
    if (!artist) {
        return false;
    }

    if (artist.aName === null || artist.rName === null || artist.country === null) {
        return false
    }

    const longArtistName: number = artist.aName.trim().replace(/\s+/g, " ").length;
    const longRealName: number = artist.rName.trim().replace(/\s+/g, " ").length;

    const dadesOK: boolean = longArtistName > 0 && longArtistName <= maxArtist
        && longRealName > 0 && longRealName <= maxTitol;
    
    if (!dadesOK) {
        return false;
    }
    
    const countryResult = await getCountryById(artist.country);
    return countryResult.success;
}
