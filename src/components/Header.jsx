import React, { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Button } from './ui/button'
import { Show, SignIn, SignInButton, SignUpButton, UserButton, useUser } from '@clerk/react'
import { BriefcaseBusiness, Heart, PenBox } from 'lucide-react'

function Header() {

  const [showSignIn , setShowSignIn] = useState(false);

  const { user } = useUser();
  const userRole = user?.publicMetadata?.role ?? user?.unsafeMetadata?.role;

  const [searchParams , setSearchParams] = useSearchParams();
  useEffect(()=>{
    if(searchParams.get('sign-in')){
      setShowSignIn(true);
    }
  },[searchParams])

  const HandleOverlayClick = (e)=>{
    if(e.target === e.currentTarget){
      setShowSignIn(false);
      setSearchParams({});
    }
  }

  return (
    <>
      <nav className="py-4 flex justify-between items-center">
        <Link to="/">
            <img src="./LogoMain.png" className="h-10" />        
        </Link>

        <div className="flex gap-8">
          <Show when="signed-out">
            <Button variant="outline" onClick={()=> setShowSignIn(true)}>
              Login </Button>
          </Show>
          <Show when="signed-in">
            
              {userRole === 'recruiter' && (
                <Link to="/post-job">
                  <Button variant="destructive" className="rounded-full">
                    <PenBox size={20} className="mr-2" />
                    Post a Job
                  </Button>
                </Link>
              )}
            
            <UserButton appearance={{
                  elements: {
                    userButtonAvatarBox: "w-10 h-10 rounded-full"
                  },
                }}
              >
                <UserButton.MenuItems>
                  <UserButton.Link label='My Jobs' labelIcon={<BriefcaseBusiness size={15} />} href='/my-job' />
                  <UserButton.Link label='Saved Jobs' labelIcon={<Heart size={15} />} href='/saved-jobs' />
                </UserButton.MenuItems>
            </UserButton>
          </Show>
        </div>
      </nav>

      {
      showSignIn && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50"
          onClick={HandleOverlayClick}
        > 
          <SignIn
              signUpForceRedirectUrl="/onboarding"
              fallbackRedirectUrl="/onboarding" 
          />
        </div>
      )
    }
    </>
  )
}

export default Header
