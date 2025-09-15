import { useState, useCallback } from "react";
import { mockFetchData } from "../mocks/server";

export const useApi = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const callApi = useCallback(async (url, options = {}) => {
    setLoading(true);
    setError(null);

    try {
      // For development, use mock data
      if (process.env.NODE_ENV === "development") {
        // Extract params from URL or use default
        const urlParams = new URLSearchParams(url.split("?")[1]);
        const params = {
          first: parseInt(urlParams.get("first")) || 0,
          rows: parseInt(urlParams.get("size")) || 10,
          sortField: urlParams.get("sort")?.split(",")[0],
          sortOrder: urlParams.get("sort")?.includes("asc") ? 1 : -1,
          filters: Object.fromEntries(urlParams.entries()),
        };

        return await mockFetchData(params);
      }

      // For production, make actual API call
      const response = await fetch(url, {
        headers: {
          "Content-Type": "application/json",
          ...options.headers,
        },
        ...options,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return { callApi, loading, error };
};
