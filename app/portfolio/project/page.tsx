"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { ShootPageContent } from "../../components/ShootPageContent";

function RuntimeProject() { const params = useSearchParams(); return <ShootPageContent slug={params.get("slug") ?? ""} />; }
export default function RuntimeProjectPage() { return <Suspense fallback={null}><RuntimeProject /></Suspense>; }
