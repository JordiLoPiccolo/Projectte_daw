import { Link } from "react-router";
import type { GETUser } from "../../../APIManagement/Users/Interfaces/User";

type UserMode = "admin" | "user";

interface MenuProps {
    mode: UserMode;
    onModeChange: (mode: UserMode) => void;
    users: GETUser[];
    userId: string;
    userError: string | null;
    onUserChange: (userId: string) => void;
}

const Menu = ({ mode, onModeChange, users, userId, userError, onUserChange }: MenuProps) => {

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

            {mode === "user" ? (<>
                <Link to="/Play">Reproducció</Link>
            </>
            ) : (<>
                
            </>
            )}


            {mode === "admin" ? (
                <>
                    <Link to="/SongManagement">Gestió cancons </Link>
                    <Link to="/UserManagement">Gestió usuaris </Link>
                    <Link to="/ArtistManagement">Gestió artistes </Link>
                    <Link to="/PlayListManagement">Gestió playlists </Link>
                    <Link to="/HistoryManagement">Historial</Link>
                </>
            ) : (
                <>
                    <label className="user-switcher">
                        Usuari
                        <select
                            value={userId}
                            onChange={(event) => onUserChange(event.target.value)}
                            disabled={users.length === 0}
                        >
                            {users.length === 0 && <option value="">No hi ha usuaris disponibles</option>}
                            {users.map((user) => (
                                <option key={user.id} value={user.id}>{user.email}</option>
                            ))}
                        </select>
                    </label>
                    {userError && <p role="alert">{userError}</p>}
                    <Link to="/UserPlaylistManagement">Gestió playlists</Link>
                    <Link to="/UserHistoryManagement">Historial</Link>
                </>
            )}
        </nav>
    )
}
export default Menu;