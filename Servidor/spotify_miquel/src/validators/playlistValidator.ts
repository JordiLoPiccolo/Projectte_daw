import { users } from "../data/user/users";
import { Playlist } from "../interfaces/playlist/playlist";
import { maxArtist, maxTitol } from "../interfaces/track/trackConstants";
import { UserBD } from "../interfaces/user/userBD";
import { getUserById } from "../serveis/userServeis";


export async function isValidPlaylist(PList: Playlist): Promise<boolean> {

    console.log(PList.title);
    console.log(PList.user_id);

    if (!PList) {
        return false;
    }

    if (PList.title === null || PList.user_id === null) {
        return false
    }



    const longArtistName: number = PList.title.trim().replace(/\s+/g, " ").length;
    const longRealName: number = PList.user_id.trim().replace(/\s+/g, " ").length;

    const dadesOK: boolean = longArtistName > 0 && longArtistName <= maxArtist
        && longRealName > 0 && longRealName <= maxTitol;

    if (!dadesOK) {
        return false;
    }

    const UserOK = await getUserById(PList.user_id);
    return UserOK.success;
 
}
