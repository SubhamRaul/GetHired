import { useState } from 'react'
import './App.css'
import {Button} from './components/ui/Button'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import AppLayout from './layouts/AppLayout'
import LandingPage from './pages/LandingPage'
import Onboarding from './pages/Onboarding'
import JobListing from './pages/JobListing'
import Job from './pages/Job'
import PostJob from './pages/PostJob'
import MyJob from './pages/MyJob'
import SavedJobs from './pages/Saves-jobs'
import { ThemeProvider } from './components/theme-provider'
import ProtectedRoute from './components/protected-route'

function App() {
  const router = createBrowserRouter([
    {
      path:'/',
      element:<AppLayout />,
      children:[
        {
          path:'/',
          element: <LandingPage />
        },
        {
          path:'/onboarding',
          element:(
            <ProtectedRoute> <Onboarding /> </ProtectedRoute>
          )
        },
        {
          path:'/jobs',
          element: (
            <ProtectedRoute>
              <JobListing />
            </ProtectedRoute>
          )
        },
        {
          path:'/job/:id',
          element: (
            <ProtectedRoute>
              <Job />
            </ProtectedRoute>
          )
        },
        {
          path:'/post-job',
          element: (
            <ProtectedRoute>
              <PostJob />
            </ProtectedRoute>
          )
        },
        {
          path:'/my-job',
          element: (
            <ProtectedRoute>
              <MyJob />
            </ProtectedRoute>
          )
        },
        {
          path:'/saved-jobs',
          element: (
            <ProtectedRoute>
              <SavedJobs />
            </ProtectedRoute>
          )
        }
      ]
    }
  ])

  return (
    <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
      <RouterProvider router={router} />
    </ThemeProvider>    
    
  )
}

export default App
