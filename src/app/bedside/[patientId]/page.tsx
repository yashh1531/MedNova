import { BedsidePatientDisplay } from "@/features/bedside";

export default async function BedsidePage({
  params
}: {
  params: Promise<{ patientId: string }>;
}) {
  const { patientId } = await params;

  return <BedsidePatientDisplay patientId={decodeURIComponent(patientId)} />;
}
