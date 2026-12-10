// @summary "/" lands on the person's start page: Today (default for new accounts) or the classic Dashboard.

import { Navigate } from "react-router-dom";
import { useAiFirstStore } from "@/store/aiFirst";

export default function StartPageRedirect() {
  const startPage = useAiFirstStore((s) => s.startPage);
  return <Navigate to={startPage === "dashboard" ? "/home/dashboard" : "/home/today"} replace />;
}
