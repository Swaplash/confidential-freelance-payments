"use client";

import { useEffect, useState } from "react";

type Job = {
  id: number;
  title: string;
  description: string;
  freelancer: string;
  milestones: number;
  status: string;
};

export function JobList() {
  const [jobs, setJobs] = useState<Job[]>([]);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/jobs`)
      .then((r) => r.json())
      .then(setJobs)
      .catch(() => setJobs([]));
  }, []);

  if (jobs.length === 0) return <p>No jobs yet.</p>;

  return (
    <ul style={{ listStyle: "none", padding: 0, display: "grid", gap: 12 }}>
      {jobs.map((job) => (
        <li key={job.id} style={{ border: "1px solid #333", borderRadius: 8, padding: 12 }}>
          <strong>{job.title}</strong> — <span>{job.status}</span>
          <p>{job.description}</p>
          <small>Freelancer: {job.freelancer}</small>
          {/* fund / submit / release / withdraw buttons call the escrow contract
              via wagmi useWriteContract, amount encrypted with lib/eerc.ts first */}
        </li>
      ))}
    </ul>
  );
}
