import supabaseClient from "@/utils/supabase";

export async function getJobs(token , {location , company_id, searchQuery, user_id}) {
    try{
        const supabase = await supabaseClient(token);
        let query = supabase
          .from("jobs")
          .select("* , company:companies(name,logo_url) , saved:saved_jobs!left(id,user_id)");

        if (user_id) {
            query = query.eq("saved.user_id", user_id);
        }

        if (location) {
            query = query.eq("location", location);
        }
        if (company_id) {
            query = query.eq("company_id", company_id);
        }
        if (searchQuery) {
            query = query.ilike("title", `%${searchQuery}%`);
        }

        const { data, error } = await query;
        if (error){
            console.log("Error fetching jobs :",error);
            throw error;
        }
        return data;
    } catch (error) {
        console.error("Error fetching jobs:", error);
        throw error;
    }
};

export async function getSavedJobs(token, { user_id }) {
  const supabase = await supabaseClient(token);
  const { data, error } = await supabase
    .from("saved_jobs")
    .select("*, job: jobs(*, company: companies(name,logo_url))")
    .eq("user_id", user_id);

  if (error) {
    console.error("Error fetching Saved Jobs:", error);
    throw error;
  }

  return data;
}

export async function getSingleJob(token, { job_id }) {
  const supabase = await supabaseClient(token);
  let query = supabase
    .from("jobs")
    .select(
      "*, company: companies(name,logo_url), application_count: applications(count)"
    )
    .eq("id", job_id)
    .single();

  const { data, error } = await query;

  if (error) {
    console.error("Error fetching Job:", error);
    throw error;
  }

  return data;
}

export async function getJobApplications(token, { job_id }) {
  const supabase = await supabaseClient(token);
  const { data, error } = await supabase
    .from("applications")
    .select("*, job:jobs(title, company:companies(name))")
    .eq("job_id", job_id);

  if (error) {
    throw error;
  }

  return data;
}

export async function saveJob(token, { alreadySaved }, saveData) {
  const supabase = await supabaseClient(token);

  if (alreadySaved) {
    // If the job is already saved, remove it for this user only
    const { data, error: deleteError } = await supabase
      .from("saved_jobs")
      .delete()
      .eq("user_id", saveData.user_id)
      .eq("job_id", saveData.job_id)
      .select();

    if (deleteError) {
      console.error("Error removing saved job:", deleteError);
      throw deleteError;
    }

    return data;
  } else {
    // If the job is not saved, add it to saved jobs
    const { data, error: insertError } = await supabase
      .from("saved_jobs")
      .insert([saveData])
      .select();

    if (insertError) {
      console.error("Error saving job:", insertError);
      throw insertError;
    }

    return data;
  }
}

// - job isOpen toggle - (recruiter_id = auth.uid())
export async function updateHiringStatus(token, { job_id }, isOpen) {
  const supabase = await supabaseClient(token);
  const { data, error } = await supabase
    .from("jobs")
    .update({ isOpen })
    .eq("id", job_id)
    .select();

  if (error) {
    console.error("Error Updating Hiring Status:", error);
    throw error;
  }

  return data;
}

// get my created jobs
export async function getMyJobs(token, { recruiter_id }) {
  const supabase = await supabaseClient(token);

  const { data, error } = await supabase
    .from("jobs")
    .select("*, company: companies(name,logo_url)")
    .eq("recruiter_id", recruiter_id);

  if (error) {
    console.error("Error fetching Jobs:", error);
    throw error;
  }

  return data;
}

// Delete job
export async function deleteJob(token, { job_id }) {
  const supabase = await supabaseClient(token);

  const { data, error: deleteError } = await supabase
    .from("jobs")
    .delete()
    .eq("id", job_id)
    .select();

  if (deleteError) {
    console.error("Error deleting job:", deleteError);
    return data;
  }

  return data;
}

// - post job
export async function addNewJob(token, _, jobData) {
  const supabase = await supabaseClient(token);

  const { data, error } = await supabase
    .from("jobs")
    .insert([jobData])
    .select();

  if (error) {
    console.error(error);
    throw new Error("Error Creating Job");
  }

  return data;
}