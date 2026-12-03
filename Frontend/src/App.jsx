import { useState } from 'react'
import {Routes, Route, BrowserRouter} from 'react-router-dom'
import './App.css'

import Home from './components/Home'
import Login from './components/Login'
import Signup from './components/Signup'
import Itinerary from './components/Itinerary'
import LandmarkDetails from './components/Landmark'
import GallerySearch from './components/TitleSearch/index.jsx'
import Profile from './components/Profile'

import ProtectedRoute from './components/ProtectedRoutes'

function App() {
  const [count, setCount] = useState(0)

  return (
    <BrowserRouter>
      <Routes>
        <Route path='/login' Component={Login} />
        <Route path='/signup' Component={Signup} />
        
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<Home />} />
          <Route path='/profile' element={<Profile />} />
          <Route path='/itinerary' element={<Itinerary/>} />
          <Route path='landmark' element={<LandmarkDetails />} />
          <Route path='/gallerysearch' element={<GallerySearch />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
