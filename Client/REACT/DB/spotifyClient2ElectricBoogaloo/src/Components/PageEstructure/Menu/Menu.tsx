import { useState } from "react";
import { Link } from "react-router";


const Menu = () => {
    const [mode, setMode] = useState<"admin" | "user">("user");

    return (
        <nav>
            <div role="group" aria-label="Mode d'ús">
                <button
                    type="button"
                    aria-pressed={mode === "admin"}
                    onClick={() => setMode("admin")}
                >
                    Admin
                </button>
                <button
                    type="button"
                    aria-pressed={mode === "user"}
                    onClick={() => setMode("user")}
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
                </>
            ) : (
                <Link to="/UserPlaylistManagement">Gestió playlists(user)</Link>
            )}
        </nav>
    )
}
export default Menu;