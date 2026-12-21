import { useEffect, useState } from 'react';
import type { GETTrack } from '../../APIManagement/Tracks/Interfaces/Track';
import type { GETPlaylist } from '../../APIManagement/Playlists/Interface/Playlist';
import ReproCard from '../../Components/Reproductor/ReproCard';
import PlaylistCard from '../../Components/LlistaReproduccio/PlaylistCard';
import ListSongs from '../../Components/Songs/ListSongs';
import SongCard from '../../Components/Songs/SongCard';
import type { TrackView } from '../../Components/Songs/Types/TrackView';
import { ENV } from '../../Config/env';
import type { Like } from '../../Model/Like';
import type { reproductor } from '../../Model/Reproductor';
import type { GETPlaylistTracks } from '../../APIManagement/PlaylistTrack/Interface/PlaylistTrack';
import { getIncrementReproduction } from '../../Components/getIncrementReproduction';

interface PlayProps {
    userId: string;
}

const Play = ({ userId }: PlayProps) => {
    const [tracks, setTracks] = useState<GETTrack[]>([]);
    const [playlists, setPlaylist] = useState<GETPlaylist[]>([]);
    const [playlistTracks, setPlaylistTracks] = useState<GETPlaylistTracks[]>([]);
    const [currentTrackId, setCurrentTrackId] = useState<string | null>(null);
    const [likesByTrack, setLikesByTrack] = useState<Record<string, Like>>({});
    const [likeError, setLikeError] = useState<string | null>(null);

    const [cancoReproduint, setReproduccio] = useState<reproductor>(
        {
            titol: "",
            reproduint: false
        }
    );
    const [track, setTrack] = useState<TrackView>(
        {
            id: "",
            title: "",
            artist: "",
            artist_id: "",
            duration: 0,
            reproduccions: 0,
            likes: {
                like: false,
                totalLikes: 0
            },
        });


    async function carregarDadesTrack() {

        const resposta: Response = await fetch(`${ENV.API_BASE_URL}/tracks`);
        const listTrack: GETTrack[] = await resposta.json() as GETTrack[];
        setTracks(listTrack);
    }

    async function carregarDadesPlaylist() {

        const resposta: Response = await fetch(`${ENV.API_BASE_URL}/playlists`);
        const listPlaylist: GETPlaylist[] = await resposta.json() as GETPlaylist[];
        setPlaylist(listPlaylist);
    }

    async function carregarDadesPlaylistTracks() {

        const resposta: Response = await fetch(`${ENV.API_BASE_URL}/playlistTracks`);
        const listPlaylistTracks: GETPlaylistTracks[] = await resposta.json() as GETPlaylistTracks[];
        setPlaylistTracks(listPlaylistTracks);
    }

    async function carregarLikes(userId: string): Promise<Array<Like & { track_id: string }>> {
        const response = await fetch(
            `${ENV.API_BASE_URL}/likes?user_id=${encodeURIComponent(userId)}`
        );
        if (!response.ok) {
            throw new Error(`No s'han pogut carregar els likes (${response.status})`);
        }

        return await response.json() as Array<Like & { track_id: string }>;
    }

    useEffect(
        () => {
            carregarDadesTrack();
            carregarDadesPlaylist();
            carregarDadesPlaylistTracks();
        }, []
    );

    useEffect(() => {
        let cancelled = false;
        setLikesByTrack({});
        setLikeError(null);
        setTrack((current) => ({ ...current, likes: { like: false, totalLikes: 0 } }));

        if (userId) {
            carregarLikes(userId).then((savedLikes) => {
                if (cancelled) {
                    return;
                }

                setLikesByTrack(Object.fromEntries(
                    savedLikes.map((savedLike) => [
                        savedLike.track_id,
                        { like: savedLike.like, totalLikes: savedLike.totalLikes }
                    ])
                ));
                setTrack((current) => {
                    const currentLike = savedLikes.find((savedLike) => savedLike.track_id === current.id);
                    return currentLike
                        ? { ...current, likes: { like: currentLike.like, totalLikes: currentLike.totalLikes } }
                        : current;
                });
            }).catch((error: unknown) => {
                if (!cancelled) {
                    setLikeError(error instanceof Error ? error.message : "No s'han pogut carregar els likes.");
                }
            });
        }

        return () => {
            cancelled = true;
        };
    }, [userId]);

    async function incrementReproduction(inc: number, selectedTrack?: GETTrack) {
        const trackToPlay = selectedTrack ?? tracks.find((currentTrack) => currentTrack.id === currentTrackId);

        if (selectedTrack) {
            setCurrentTrackId(selectedTrack.id);
            setTrack({
                ...selectedTrack,
                reproduccions: inc,
                likes: likesByTrack[selectedTrack.id] ?? { like: false, totalLikes: 0 },
            });
        } else {
            setTrack((previousTrack: TrackView) => ({
                ...previousTrack,
                reproduccions: previousTrack.reproduccions + inc,
            }));
        }

        if (trackToPlay) {
            setReproduccio({ titol: trackToPlay.title, reproduint: true });
        }

        const trackId = trackToPlay?.id ?? currentTrackId;
        if (!trackId || !userId) return;
        const historyAdded = await getIncrementReproduction(trackId, userId);
        if (!historyAdded) {
            return false;
        }

    }

    async function guardarCancoAPlaylist(playlist: GETPlaylist) {
        if (!currentTrackId || !userId) {
            return;
        }

        const jaGuardada = playlistTracks.some(
            (item) => item.playlist_id === playlist.id && item.track_id === currentTrackId
        );
        if (jaGuardada) {
            return;
        }

        const response = await fetch(`${ENV.API_BASE_URL}/playlisttracks`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                playlist_id: playlist.id,
                track_id: currentTrackId
            })
        });

        if (response.ok) {
            setPlaylistTracks((current) => [
                ...current,
                { playlist_id: playlist.id, track_id: currentTrackId }
            ]);
        }
    }

    function aturarReproduccio() {
        setReproduccio({
            titol: "no s'està reproduint cap canco",
            reproduint: false
        });
    }

    async function gestionarLikes() {
        if (!currentTrackId) {
            return;
        }

        const trackId = currentTrackId;
        const currentLike = likesByTrack[trackId] ?? track.likes;
        const likeUrl = `${ENV.API_BASE_URL}/likes`;

        try {
            setLikeError(null);
            const response = currentLike.like
                ? await fetch(`${likeUrl}/${userId}/${trackId}`, { method: "DELETE" })
                : await fetch(likeUrl, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ user_id: userId, track_id: trackId })
                });

            if (!response.ok) {
                throw new Error(`No s'ha pogut desar el like (${response.status})`);
            }

            const updatedLike: Like & { track_id: string } = await response.json() as Like & { track_id: string };
            const likeState: Like = {
                like: updatedLike.like,
                totalLikes: updatedLike.totalLikes
            };
            setLikesByTrack((current) => ({ ...current, [trackId]: likeState }));
            setTrack((current) => current.id === trackId
                ? { ...current, likes: likeState }
                : current);
        } catch (error: unknown) {
            setLikeError(error instanceof Error ? error.message : "No s'ha pogut desar el like.");
        }
    }

    async function handleRandom() {
        if (tracks.length === 0) return;

        const random: number = Math.floor(Math.random() * tracks.length)
        const randomTrack: TrackView = {
            ...tracks[random],
            likes: likesByTrack[tracks[random].id] ?? { like: false, totalLikes: 0 },
            "reproduccions": Math.floor(Math.random() * 200)
        };
        setTrack(randomTrack);
        setCurrentTrackId(tracks[random].id);
        setReproduccio({ titol: tracks[random].title, reproduint: true });

        if (userId) {
            await getIncrementReproduction(tracks[random].id, userId);
        }
    }

    function gestionarReset() {
        const tr = (prev: TrackView): TrackView => {
            return {
                ...prev,
                "reproduccions": 0
            }
        }
        setTrack(tr);
    }

    function handleVolum(pujabaixa: number) {
        let volum: number;
        volum = + pujabaixa;
        return volum
    }








    return (
        <>


            <main className="play-page">
                {
                    tracks.length > 0 ?
                        <section className="song-library">
                            <h1>Llistat de cançons</h1>
                            <button className="random-button" onClick={() => handleRandom()}>Aleatori</button>
                            <table>
                                <thead>
                                    <tr>
                                        <th>Títol</th>
                                        <th>Artista</th>
                                        <th>Durada</th>
                                        <th>Acció</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <ListSongs tracks={tracks} onPlay={(selectedTrack) => incrementReproduction(1, selectedTrack)} setTrack={setTrack} />
                                </tbody>
                            </table>
                        </section>
                        : <></>
                    
                }
                <PlaylistCard
                    playlists={playlists}
                    playlistTracks={playlistTracks}
                    tracks={tracks}
                    onPlay={(selectedTrack) => incrementReproduction(1, selectedTrack)}
                    onSave={(playlist) => guardarCancoAPlaylist(playlist)}
                />

                <aside>
                    <SongCard trackInfo={track} reproduint={cancoReproduint.reproduint} play={(inc: number) => incrementReproduction(inc)} like={() => gestionarLikes()} reset={() => gestionarReset()} />
                    {likeError && <p role="alert">{likeError}</p>}
                </aside>

            </main>
            <ReproCard reproductor={cancoReproduint} controlVolum={(pujabaixa: number) => handleVolum(pujabaixa)} stop={aturarReproduccio} />
        </>
    )
}

export default Play;