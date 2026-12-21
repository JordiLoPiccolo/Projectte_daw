import express, { Express, Request, Response } from "express";
import { APICONFIG } from "./config/apiConfig";
import { trackRouter } from "./rutes/trackRutes";
import { countryRouter } from "./rutes/countryRutes";
import { userRouter } from "./rutes/userRutes";
import { artistRouter } from "./rutes/artistRutes";
import { albumRouter } from "./rutes/albumRutes";
import { playlistRouter } from "./rutes/playlistRutes";
import { albumTrackRouter } from "./rutes/albumTrackRutes";
import { playlistTrackRouter } from "./rutes/playlistTrackRutes";
import { historyRouter } from "./rutes/historyRutes";
import { likeRouter } from "./rutes/likeRutes";
import { corsOptions } from "./config/cors";
import cors from "cors";


//albumTrack + playlistTrack, només fer put i delete
//history no es fa de moment

export const app: Express = express();

app.use(cors(corsOptions));

app.use(express.json());

app.get("/", (_req: Request, res: Response) => { // _req → petició rebuda però no utilitzada
    return res.json(JSON.stringify(APICONFIG));
});

app.use("/tracks", trackRouter);

app.use("/countries", countryRouter);

app.use("/users", userRouter);

app.use("/artists", artistRouter);

app.use("/albums", albumRouter);

app.use("/playlists", playlistRouter);

app.use("/albumtracks", albumTrackRouter);

app.use("/playlisttracks", playlistTrackRouter);

app.use("/histories", historyRouter);

app.use("/likes", likeRouter);
