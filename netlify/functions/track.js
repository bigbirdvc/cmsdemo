// Netlify function stub — receives tracking events from design/frame.js (sendBeacon on *.netlify.app).
// DEMO: logs only. Later: insert into Supabase (events table) so pull_stats.py can read real traffic.
export default async (req) => {
  const event = await req.json().catch(() => null);
  console.log("track", event);
  return new Response("ok");
};
