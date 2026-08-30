import { useSession } from "@clerk/react";
import { useState } from "react";

const useFetch = (cb , options = {}) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { session } = useSession();

  const fn = async (...args) => {
    if (!session) return;

    setLoading(true);
    setError(null);

    try {
        
      const supabaseAccessToken = await session.getToken({ template: "supabase" });

      const response = await cb(supabaseAccessToken, options ,  ...args);
      setData(response);
      setError(null);

    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  return { data, loading, error, fn };
};

export default useFetch;