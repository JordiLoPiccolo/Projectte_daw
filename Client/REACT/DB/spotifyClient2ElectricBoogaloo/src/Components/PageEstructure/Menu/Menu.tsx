import { Link } from "react-router";
import { usuaris } from "../../users";

type UserMode = "admin" | "user";

interface MenuProps {
    mode: UserMode;
    onModeChange: (mode: UserMode) => void;
    user: string;
    onUserChange: (user: string) => void;
}

const Menu = ({ mode, onModeChange, user, onUserChange }: MenuProps) => {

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
                    <label className="user-switcher">
                        Usuari
                        <select value={user} onChange={(event) => onUserChange(event.target.value)}>
                            {usuaris.map((username) => (
                                <option key={username} value={username}>{username}</option>
                            ))}
                        </select>
                    </label>
                    <Link to="/UserPlaylistManagement">Gestió playlists(user)</Link>
                    <Link to="/UserHistoryManagement">Historial (user)</Link>
                </>
            )}
        </nav>
    )
}
export default Menu;