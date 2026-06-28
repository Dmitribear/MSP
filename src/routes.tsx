import type { ReactElement } from "react";
import { DashboardPage } from "./pages/dashboard/DashboardPage";
import { UploadPage } from "./pages/upload/UploadPage";
import { ExtractionPage } from "./pages/ExtractionPage";
import { NormalizationPage } from "./pages/NormalizationPage";
import { PriceChangesPage } from "./pages/PriceChangesPage";
import { AnalyticsPage } from "./pages/AnalyticsPage";
import { InsightsPage } from "./pages/InsightsPage";
import { ClinicsPage } from "./pages/ClinicsPage";
import { ArchivePage } from "./pages/ArchivePage";
import { NotificationsPage } from "./pages/NotificationsPage";

export interface AppRoute {
  path: string;
  element: ReactElement;
}

export const routes: AppRoute[] = [
  { path: "/", element: <DashboardPage /> },
  { path: "/upload", element: <UploadPage /> },
  { path: "/extraction", element: <ExtractionPage /> },
  { path: "/normalization", element: <NormalizationPage /> },
  { path: "/price-changes", element: <PriceChangesPage /> },
  { path: "/analytics", element: <AnalyticsPage /> },
  { path: "/insights", element: <InsightsPage /> },
  { path: "/clinics", element: <ClinicsPage /> },
  { path: "/archive", element: <ArchivePage /> },
  { path: "/notifications", element: <NotificationsPage /> },
];
