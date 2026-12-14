import { dayKey } from "@urban-legends/domain";
import { useEffect, useState } from "react";

// How often the day is looked at again: a day starts at most this late.
const CHECK_MS = 60 * 1000;

/**
 * The current calendar day in `timeZone`, as a "YYYY-MM-DD" key, moving on by
 * itself shortly after midnight there. For a query that charts up to today:
 * the key is its argument, so the query re-runs once a day, not on every tick.
 */
export function useToday(timeZone: string): string {
  const [today, setToday] = useState(() => dayKey(Date.now(), timeZone));
  useEffect(() => {
    const look = () => setToday(dayKey(Date.now(), timeZone));
    look();
    const timer = setInterval(look, CHECK_MS);
    return () => clearInterval(timer);
  }, [timeZone]);
  return today;
}
