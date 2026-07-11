import { getAll, addRecord } from "@/lib/achievementStore";

export async function GET() {
  return Response.json({ records: getAll() });
}

export async function POST(request) {
  const body = await request.json();
  const record = {
    person_name: body.person_name,
    achievement_type: body.achievement_type,
    title: body.title,
    organization: body.organization,
    date: body.date,
    confidence: body.confidence,
  };
  const saved = addRecord(record);
  return Response.json(saved);
}
