import { Link } from "react-router";


const Menu = () => {
    return (
        <nav>
            <Link to="/Play">Reproducció</Link>
            <Link to="/SongManagement">Gestió cancons</Link>
            <Link to="/UserManagement">Gestió usuaris</Link>
            <Link to="/ArtistManagement">Gestió artistes</Link>
            <Link to="/PlayListManagement">Gestió playlists (admin)</Link>
            <Link to="/UserPlaylistManagement">Gestió playlists</Link>
        </nav>
    )
}
export default Menu;