import React from 'react'
import { useUser } from '@clerk/react'
import { Navigate, useLocation } from 'react-router-dom';

const ProtectedRoute = ({children}) => {
    const { isSignedIn,user,isLoaded } = useUser();
    const { pathname } = useLocation();
    const userRole = user?.publicMetadata?.role ?? user?.unsafeMetadata?.role;

    if(isLoaded && !isSignedIn && isSignedIn !== undefined){
        return <Navigate to="/?sign-in=true" />
    } 
    // check onboarding status
    if(user!=undefined && isLoaded && !userRole && pathname !== '/onboarding'){
        return <Navigate to="/onboarding" />
    }

    return  children;
  
}

export default ProtectedRoute
