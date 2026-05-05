import { useEffect, useState } from "react";

export function useSimulation(config) {
  const [state, setState] = useState({
    loading: true,
    error: "",
    data: null
  });

  useEffect(() => {
    let cancelled = false;

    async function run() {
      setState((current) => ({ ...current, loading: true, error: "" }));

      try {
        const response = await fetch("/api/simulate", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(config)
        });

        if (!response.ok) {
          throw new Error(`Simulation request failed with ${response.status}`);
        }

        const payload = await response.json();
        if (!cancelled) {
          setState({
            loading: false,
            error: "",
            data: payload
          });
        }
      } catch (error) {
        if (!cancelled) {
          setState({
            loading: false,
            error: error.message,
            data: null
          });
        }
      }
    }

    run();
    return () => {
      cancelled = true;
    };
  }, [config]);

  return state;
}
