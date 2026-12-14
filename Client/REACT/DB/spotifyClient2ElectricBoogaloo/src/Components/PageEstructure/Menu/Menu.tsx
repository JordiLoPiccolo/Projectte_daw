import { Link } from "react-router";

type UserMode = "admin" | "user";

interface MenuProps {
    mode: UserMode;
    onModeChange: (mode: UserMode) => void;
}

const Menu = ({ mode, onModeChange }: MenuProps) => {

    return (
        <nav>
            <div role="group" aria-label="Mode d'ús">
                <button
                    type="button"
                    aria-pressed={mode === "admin"}
                    onClick={() => onModeChange("admin")}
                >
                    Admin
                </button>
                <button
                    type="button"
                    aria-pressed={mode === "user"}
                    onClick={() => onModeChange("user")}
                >
                    User
                </button>
            </div>
            <Link to="/Play">Reproducció</Link>
            {mode === "admin" ? (
                <>
                    <Link to="/SongManagement">Gestió cancons (admin)</Link>
                    <Link to="/UserManagement">Gestió usuaris (admin)</Link>
                    <Link to="/ArtistManagement">Gestió artistes (admin)</Link>
                    <Link to="/PlayListManagement">Gestió playlists (admin)</Link>
                    <Link to="/HistoryManagement">Historial (admin)</Link>
                </>
            ) : (
                <>
                    <Link to="/UserPlaylistManagement">Gestió playlists(user)</Link>
                    <Link to="/UserHistoryManagement">Historial (user)</Link>
                </>
            )}
        </nav>
    )
}
export default Menu;