import { cronJobs } from "convex/server";

import { internal } from "./_generated/api";

const crons = cronJobs();

// Uploads registered but never attached as Evidence (evidence.ts).
crons.hourly("sweep pending uploads", { minuteUTC: 0 }, internal.evidence.sweepPendingUploads, {});

export default crons;
