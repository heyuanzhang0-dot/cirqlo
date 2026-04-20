import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { HomePage } from "./pages/HomePage";
import { LandingPage } from "./pages/LandingPage";

const DashboardPage = lazy(() => import("./pages/DashboardPage"));

export default function App() {
  return (
    <BrowserRouter>
      <Suspense
        fallback={<div className="min-h-screen bg-[--bg]" aria-hidden />}
      >
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/calculator" element={<HomePage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
