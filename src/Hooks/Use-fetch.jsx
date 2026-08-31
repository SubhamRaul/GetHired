import { useSession } from "@clerk/react";
import { useCallback, useRef, useState } from "react";

const useFetch = (cb , options = {}) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { session } = useSession();
  const optionsRef = useRef(options);
  optionsRef.current = options;

  const fn = useCallback(async (...args) => {
    if (!session) return;

    setLoading(true);
    setError(null);

    try {
        
      const supabaseAccessToken = await session.getToken({ template: "supabase" });

      const response = await cb(supabaseAccessToken, optionsRef.current, ...args);
      setData(response);
      setError(null);
      return response;

    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [cb, session]);

  return { data, loading, error, fn };
};

export default useFetch;