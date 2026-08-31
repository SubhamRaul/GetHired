import React from 'react'
import { useEffect } from "react";
import { BarLoader } from "react-spinners";
import MDEditor from "@uiw/react-md-editor";
import { useParams } from "react-router-dom";
import { useUser } from "@clerk/react";
import { Briefcase, DoorClosed, DoorOpen, MapPinIcon } from "lucide-react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ApplyJobDrawer } from "@/components/apply-job";
import ApplicationCard from "@/components/application-card";

import useFetch from "@/Hooks/Use-fetch";
import { getJobApplications, getSingleJob, updateHiringStatus } from "@/api/apiJobs";
import { getApplicationForJob } from "@/api/apiApplications";

const Job = () => {
  const { id } = useParams();
  const { isLoaded, user } = useUser();

  const {
    loading: loadingJob,
    data: job,
    fn: fnJob,
  } = useFetch(getSingleJob, {
    job_id: id,
  });

  const { data: applications, fn: fnApplications } = useFetch(
    getJobApplications,
    { job_id: id }
  );

  const { data: candidateApplication, fn: fnCandidateApplication } = useFetch(
    getApplicationForJob,
    { candidate_id: user?.id, job_id: id }
  );

  const { loading: loadingHiringStatus, fn: fnHiringStatus } = useFetch(
    updateHiringStatus,
    {
      job_id: id,
    }
  );

  const handleStatusChange = (value) => {
    const isOpen = value === "open";
    fnHiringStatus(isOpen).then(() => fnJob());
  };

  useEffect(() => {
    if (isLoaded) fnJob();
  }, [isLoaded, fnJob]);

  useEffect(() => {
    if (job && user?.id === job.recruiter_id) {
      fnApplications();
    } else if (job && user?.id) {
      fnCandidateApplication();
    }
  }, [fnApplications, fnCandidateApplication, job, user?.id]);

  if (!isLoaded || loadingJob) {
    return <BarLoader className="mb-4" width={"100%"} color="#36d7b7" />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col-reverse gap-6 md:flex-row justify-between items-center">
        <h1 className="gradient-title font-extrabold pb-3 text-4xl sm:text-6xl">
          {job?.title}
        </h1>
        <img src={job?.company?.logo_url} className="h-12" alt={job?.title} />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:justify-between sm:items-center">
        <div className="flex gap-2 text-slate-200">
          <MapPinIcon className="mt-0.5" /> {job?.location}
        </div>
        <div className="flex gap-2 text-slate-200">
          <Briefcase className="mt-0.5" /> {job?.application_count?.[0]?.count ?? 0} Applicants
        </div>
        <div className="flex gap-2 text-slate-200">
          {job?.isOpen ? (
            <>
              <DoorOpen className="mt-0.5" /> Open
            </>
          ) : (
            <>
              <DoorClosed className="mt-0.5" /> Closed
            </>
          )}
        </div>
      </div>

      {job?.recruiter_id === user?.id && (
        <Select onValueChange={handleStatusChange}>
          <SelectTrigger
            className={`w-full ${job?.isOpen ? "bg-green-950" : "bg-red-950"}`}
          >
            <SelectValue
              placeholder={
                "Hiring Status " + (job?.isOpen ? "( Open )" : "( Closed )")
              }
            />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="open">Open</SelectItem>
            <SelectItem value="closed">Closed</SelectItem>
          </SelectContent>
        </Select>
      )}

      <div className="space-y-2">
        <h2 className="text-2xl sm:text-3xl font-bold">About the job</h2>
        <p className="sm:text-lg leading-7 text-slate-200">{job?.description}</p>
      </div>

      <div className="space-y-3">
        <h2 className="text-2xl sm:text-3xl font-bold">
          What we are looking for
        </h2>
        <div className="job-requirements">
          <MDEditor.Markdown
            source={job?.requirements}
            className="bg-transparent sm:text-lg leading-7 text-slate-200 [&_ul]:mt-3 [&_ul]:space-y-2 [&_li]:leading-7 [&_p]:mb-3 [&_p:last-child]:mb-0"
          />
        </div>
      </div>

      {job?.recruiter_id !== user?.id && (
        <ApplyJobDrawer
          job={job}
          user={user}
          fetchJob={fnJob}
          applied={candidateApplication}
        />
      )}
      {loadingHiringStatus && <BarLoader width={"100%"} color="#36d7b7" />}
      {applications?.length > 0 && job?.recruiter_id === user?.id && (
        <div className="flex flex-col gap-2">
          <h2 className="font-bold mb-4 text-xl ml-1">Applications</h2>
          {applications.map((application) => {
            return (
              <ApplicationCard key={application.id} application={application} />
            );
          })}
        </div>
      )}
    </div>
  )
}

export default Job
