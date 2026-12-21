import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import './App.css'
import Play from './Pages/Authenticated/Play';
import { useEffect, useState } from 'react';
import Menu from './Components/PageEstructure/Menu/Menu';
import SongManagement from './Pages/Admin/SongManagement';
import ArtistManagement from './Pages/Admin/ArtistManagement';
import UserManagement from './Pages/Admin/UserManagement';
import UserPlaylistManagement from './Pages/Authenticated/UserPlaylistManagement';
import PlayListManagement from './Pages/Admin/PlayListManagement';
import HistoryManagement from './Pages/HistoryManagement';
import { CURRENT_USER_ID } from './Components/getIncrementReproduction';
import type { GETUser } from './APIManagement/Users/Interfaces/User';
import { ENV } from './Config/env';




function App() {


  const [users, setUsers] = useState<GETUser[]>([]);
  const [userId, setUserId] = useState(CURRENT_USER_ID);
  const [userError, setUserError] = useState<string | null>(null);
  const [mode, setMode] = useState<"admin" | "user">("user");
  const [date, setDate] = useState(() => new Date());

  useEffect(() => {
    async function carregarUsuaris() {
      const response = await fetch(`${ENV.API_BASE_URL}/users`);
      if (!response.ok) {
        throw new Error("No s'han pogut carregar els usuaris.");
      }

      const userList: GETUser[] = await response.json() as GETUser[];
      setUsers(userList);
      setUserId((currentUserId) =>
        userList.some((user) => user.id === currentUserId)
          ? currentUserId
          : userList[0]?.id ?? ""
      );
    }

    carregarUsuaris().catch((error: unknown) => {
      setUserError(error instanceof Error ? error.message : "Error carregant els usuaris.");
    });
  }, []);

  function updateDate() {
    setDate(new Date());
  }
  return (
    <BrowserRouter>
      <header>
        <h1>Spotify Miquel</h1>
        Data:{date.getDate()}-{date.getMonth() + 1}-{date.getFullYear()}  {date.getHours()}:{date.getMinutes()}:{date.getSeconds()} ||
        User: {users.find((user) => user.id === userId)?.email ?? userId}
        <p><button onClick={() => updateDate()}>Update data</button></p>
      </header>
      <Menu
        mode={mode}
        onModeChange={setMode}
        users={users}
        userId={userId}
        userError={userError}
        onUserChange={setUserId}
      />
      <Routes>
        <Route path="/Play" element={<Play userId={userId} />} />
        <Route path="/SongManagement" element={<SongManagement />}>
        </Route>
        <Route path="/ArtistManagement" element={<ArtistManagement />} />
        <Route path="/UserManagement" element={<UserManagement />} />
        <Route path="/PlayListManagement" element={<PlayListManagement />} />
        <Route path="/UserPlaylistManagement" element={<UserPlaylistManagement userId={userId} />} />
        <Route
          path="/HistoryManagement"
          element={mode === "admin" ? <HistoryManagement /> : <Navigate to="/UserHistoryManagement" replace />}
        />
        <Route
          path="/UserHistoryManagement"
          element={<HistoryManagement userId={userId} />}
        />
      </Routes>
    </BrowserRouter>
  )
}


export default App
