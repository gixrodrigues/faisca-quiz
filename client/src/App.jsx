import { Routes, Route } from 'react-router-dom'
import Home from './screens/Home.jsx'
import Join from './screens/Join.jsx'
import Library from './screens/Library.jsx'
import QuizEditor from './screens/QuizEditor.jsx'
import Room from './screens/Room.jsx'
import NotFound from './screens/NotFound.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/entrar" element={<Join />} />
      <Route path="/biblioteca" element={<Library />} />
      <Route path="/criar" element={<QuizEditor />} />
      <Route path="/criar/:quizId" element={<QuizEditor />} />
      <Route path="/sala/:code" element={<Room role="host" />} />
      <Route path="/jogo/:code" element={<Room role="player" />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
