import type { Track } from "../../../Model/Track";
import type { TrackListView } from "./TrackListView";
import type { TrackView } from "./TrackView";

export interface SongListProps {
    tracks: TrackListView[];
    onPlay: (track: TrackListView) => void;
    setTrack: (track: TrackView) => void;
    edit?: (t: Track) => void;
    erase?: (t: Track) => void;
}