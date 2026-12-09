import { ErrorService } from "../interfaces/error/errorService";
import { SuccessService } from "../interfaces/error/successService";
import { Response, Request } from "express";
import { createPlaylist, deletePlaylist, getAllPlaylists, getPlaylistById, putPlaylist } from "../serveis/playlistServeis";
import { PlaylistBD } from "../interfaces/playlist/playlistBD";
import { SelectSuccessService } from "../interfaces/error/SelectsuccessService";
import { DeleteSuccessService } from "../interfaces/error/deleteSuccesService";
import { PutSuccessService } from "../interfaces/error/putSuccesService";

export async function getAllPlaylistController(_req: Request, res: Response): Promise<Response> {
    const playlists: PlaylistBD[] = await getAllPlaylists();
    return res.status(200).json(playlists);
}

export async function getPlaylistByIdController(req: Request, res: Response): Promise<Response> {

    const findPlaylist: SelectSuccessService<PlaylistBD> | ErrorService = await getPlaylistById(req.params.id as string);

    if (!findPlaylist) {
        return res.status(404).json({ message: `Playlist ${findPlaylist} not found lol` });
    }
    return res.status(200).json(findPlaylist);
}

export async function postPlaylistController(req: Request, res: Response): Promise<Response> {
    const result: SuccessService | ErrorService = await createPlaylist(req.body);

    if (!result.success) {
        const errorResult = result as ErrorService;
        return res.status(result.code).json({ message: errorResult.message });
    }

    return res.status(201).json(result);
}

export async function putPlaylistController(req: Request, res: Response): Promise<Response> {
    const result: PutSuccessService<Response> | ErrorService = await putPlaylist(req.body, req.params.id as string);

    if (!result.success) {
        const errorResult = result as ErrorService;
        return res.status(result.code).json({ message: errorResult.message });
    }

    return res.status(200).json(result);
}

export async function deletePlaylistController(req: Request, res: Response): Promise<Response> {
    const result: DeleteSuccessService | ErrorService = await deletePlaylist(req.params.id as string);

    if (!result.success) {
        const errorResult = result as ErrorService;
        return res.status(result.code).json({ message: errorResult.message });
    }

    return res.status(result.code).send();
}