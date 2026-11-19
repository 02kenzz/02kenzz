import { createBrowserRouter, Navigate } from 'react-router-dom'
import Login from '@/pages/Login'
import Register from '@/pages/Register'
import Onboarding from '@/pages/Onboarding'
import Game from '@/pages/Game'

export const router = createBrowserRouter([
  { path: '/login', element: <Login /> },
  { path: '/register', element: <Register /> },
  { path: '/onboarding', element: <Onboarding /> },
  { path: '/game', element: <Game /> },
  { path: '/', element: <Navigate to="/game" replace /> },
])