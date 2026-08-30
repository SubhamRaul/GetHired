import { useUser } from '@clerk/react'
import React, { useEffect, useState } from 'react'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from './ui/card';
import { Heart, MapPinIcon, TrashIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from './ui/button';
import { saveJob } from '@/api/apiJobs';
import useFetch from '@/Hooks/Use-fetch';

const JobCard = ({
    job,
    isMyJob = false,
    savedInit,
    onJobSaved= ()=>{}
}) => {

    const [saved,setsaved] = useState(savedInit)

    const {user} = useUser();

    const {
    fn: fnsavedJobs,
    data: savedjobs,
    loading: loadingJobs,
    } = useFetch(saveJob);

  const handlesavedJob = async ()=>{
    await fnsavedJobs({
        user_id:user.id,
        job_id:job.id
    })
    onJobSaved();
  }

  useEffect(()=>{
    if(savedjobs !== undefined) setsaved(savedjobs?.length > 0);
  },[savedjobs])
  //console.log("saved:", saved);
  //console.log("saved state:", saved);

  return (
    <Card className="flex flex-col">
        <CardHeader className="flex">
            <CardTitle className="flex justify-between font-bold">
                {job.title}
                {isMyJob && <TrashIcon fill="red" size={18} className='text-red-300 cursor-pointer' />}
            </CardTitle>
        </CardHeader>

        <CardContent className="flex flex-col gap-4 flex-1" >
            <div className="flex justify-between">
                {job.company && <img src={job.company.logo_url} className='h-6' />}
                <div className="flex gap-2 items-center">
                    <MapPinIcon size={15} /> {job.location}
                </div>
            </div>
            <hr/>
            {job.description.substring(0,job.description.indexOf("."))}
        </CardContent>
        <CardFooter  className="flex gap-2">
            <Link to={`/job/${job.id}`} className='flex-1'>
            <Button variant='secondary' className="w-full">
                More Details
            </Button>
            </Link>
            {!isMyJob && (
                <Button
                variant='outline'
                className='w-15'
                onClick={handlesavedJob}
                disabled={loadingJobs}
                >
                    {saved ? (<Heart size={20} stroke='red' fill='red' />) : (<Heart size={20} />)}
                </Button>
            )}
            
        </CardFooter>
    </Card>
  )
}

export default JobCard
