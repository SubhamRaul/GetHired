import { getJobs } from '@/api/apiJobs'
import React, { useEffect } from 'react'
import useFetch from "../Hooks/Use-fetch";
import { useUser } from '@clerk/react';
import { BarLoader } from 'react-spinners';
import JobCard from '@/components/JobCard';
import { getCompanies } from '@/api/apiCompanies';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { State } from 'country-state-city';

const JobListing = () => {

  const [location, setLocation] = React.useState("");
  const [company_id, setCompany_id] = React.useState("");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [companyPage, setCompanyPage] = React.useState(1);
  const {isLoaded, user} = useUser();

  const companiesPerPage = 6;

  const {
    fn: fetchJobs,
    data: jobs,
    loading: loadingJobs,
  } = useFetch(getJobs , {
    location, company_id, searchQuery, user_id: user?.id
  });
  const {
    fn: fnCompanies,
    data: companies,
  } = useFetch(getCompanies);

  useEffect(() => {
    if (isLoaded) {
      fnCompanies();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoaded]);

  useEffect(()=>{
    if (isLoaded) {
      fetchJobs();
    }
  },[company_id, fetchJobs, isLoaded, location, searchQuery]);

  const handleSearch = (e) => {
    e.preventDefault();
    let formData = new FormData(e.target);

    const query = formData.get("search-query");
    if (query) setSearchQuery(query);
  };

  const clearFilters = () => {
    setSearchQuery("");
    setCompany_id("");
    setLocation("");
    setCompanyPage(1);
  };

  const totalCompanyPages = Math.max(1, Math.ceil((companies?.length || 0) / companiesPerPage));

  React.useEffect(() => {
    if (companyPage > totalCompanyPages) {
      setCompanyPage(totalCompanyPages);
    }
  }, [companyPage, totalCompanyPages]);

  const paginatedCompanies = React.useMemo(() => {
    const safeCompanies = companies || [];
    const start = (companyPage - 1) * companiesPerPage;
    return safeCompanies.slice(start, start + companiesPerPage);
  }, [companies, companyPage]);

  if(!isLoaded){
    return <BarLoader className="mb-4" width={"100%"} color="#36d7b7" />
  }

  return (
    <div>
      <h1 className="gradient-title font-extrabold text-6xl sm:text-7xl text-center pb-8">Latest Jobs</h1>

      <form
        onSubmit={handleSearch}
        className="h-14 flex flex-row w-full gap-2 items-center mb-3"
      >
        <Input
          type="text"
          placeholder="Search Jobs by Title.."
          name="search-query"
          className="h-full flex-1  px-4 text-md"
        />
        <Button type="submit" className="h-full sm:w-28" variant="blue">
          Search
        </Button>
      </form>

      <div className="flex flex-col sm:flex-row gap-2">
        <Select value={location} onValueChange={(value) => setLocation(value)}>
          <SelectTrigger>
            <SelectValue placeholder="Filter by Location" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {State.getStatesOfCountry("IN").map(({ name }) => {
                return (
                  <SelectItem key={name} value={name}>
                    {name}
                  </SelectItem>
                );
              })}
            </SelectGroup>
          </SelectContent>
        </Select>

        <Select
          value={company_id}
          onValueChange={(value) => setCompany_id(value)}
        >
          <SelectTrigger>
            <SelectValue placeholder="Filter by Company" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {paginatedCompanies.map(({ name, id }) => {
                return (
                  <SelectItem key={name} value={String(id)}>
                    {name}
                  </SelectItem>
                );
              })}
            </SelectGroup>
          </SelectContent>
        </Select>
        <Button
          className="sm:w-1/2"
          variant="destructive"
          onClick={clearFilters}
        >
          Clear Filters
        </Button>
      </div>

      {companies && companies.length > companiesPerPage && (
        <div className="mt-4 flex justify-center">
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  onClick={() => setCompanyPage((prev) => Math.max(1, prev - 1))}
                  disabled={companyPage === 1}
                />
              </PaginationItem>

              {Array.from({ length: totalCompanyPages }, (_, index) => index + 1).map((page) => (
                <PaginationItem key={page}>
                  <PaginationLink
                    isActive={page === companyPage}
                    onClick={() => setCompanyPage(page)}
                  >
                    {page}
                  </PaginationLink>
                </PaginationItem>
              ))}

              <PaginationItem>
                <PaginationNext
                  onClick={() => setCompanyPage((prev) => Math.min(totalCompanyPages, prev + 1))}
                  disabled={companyPage === totalCompanyPages}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}

      {loadingJobs && <BarLoader className="mb-4" width={"100%"} color="#36d7b7" />}

      {!loadingJobs && (
        <div className="mt-8 grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {jobs?.length ? (
            jobs.map((job) =>{
              return (<JobCard key={job.id} job={job} savedInit={job?.saved?.length > 0} />)
            })
          ) : (
            <div>No jobs found</div>
          )}
        </div>
      )}
    </div>
  )
}

export default JobListing
