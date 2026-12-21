import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import './App.css'
import Play from './Pages/Authenticated/Play';
import { useState } from 'react';
import { randomUser } from './Components/users';
import Menu from './Components/PageEstructure/Menu/Menu';
import SongManagement from './Pages/Admin/SongManagement';
import ArtistManagement from './Pages/Admin/ArtistManagement';
import UserManagement from './Pages/Admin/UserManagement';
import UserPlaylistManagement from './Pages/Authenticated/UserPlaylistManagement';
import PlayListManagement from './Pages/Admin/PlayListManagement';
import HistoryManagement from './Pages/HistoryManagement';
import { CURRENT_USER_ID } from './Components/getIncrementReproduction';




function App() {


  const [user, setUser] = useState(() => randomUser());
  const [mode, setMode] = useState<"admin" | "user">("user");
  const [date, setDate] = useState(() => new Date());

  function updateDate() {
    setDate(new Date());
  }
  return (
    <BrowserRouter>
      <header>
        <h1>Spotify Miquel</h1>
        Data:{date.getDate()}-{date.getMonth() + 1}-{date.getFullYear()}  {date.getHours()}:{date.getMinutes()}:{date.getSeconds()} ||
        User: {user}
        <p><button onClick={() => updateDate()}>Update data</button></p>
      </header>
      <Menu mode={mode} onModeChange={setMode} user={user} onUserChange={setUser} />
      <Routes>
        <Route path="/Play" element={<Play />} />  
        <Route path="/SongManagement" element={<SongManagement />}>
        </Route>
        <Route path="/ArtistManagement" element={<ArtistManagement />} />
        <Route path="/UserManagement" element={<UserManagement />} />
        <Route path="/PlayListManagement" element={<PlayListManagement />} />
        <Route path="/UserPlaylistManagement" element={<UserPlaylistManagement />} />
        <Route
          path="/HistoryManagement"
          element={mode === "admin" ? <HistoryManagement /> : <Navigate to="/UserHistoryManagement" replace />}
        />
        <Route
          path="/UserHistoryManagement"
          element={<HistoryManagement userId={CURRENT_USER_ID} />}
        />
      </Routes>
    </BrowserRouter>
  )
}


export default App
