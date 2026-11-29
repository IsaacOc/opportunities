import { useEffect, useState } from "react";
import { BRAND } from "@design/brand";
import { ensureAuthReady, type AuthMode } from "./auth";
import { useRoute } from "./router";
import { HireHeader, Shell } from "./components/Shell";
import { ToastProvider } from "./components/ui";
import { Landing } from "./pages/Landing";
import { Today } from "./pages/Today";
import { Jobs } from "./pages/Jobs";
import { Pipeline } from "./pages/Pipeline";
import { MyInterviews } from "./pages/MyInterviews";
import { Settings } from "./pages/Settings";

type Session = { ready: false } | { ready: true; mode: AuthMode; signedIn: boolean };

export function App() {
  const [session, setSession] = useState<Session>({ ready: false });
  const route = useRoute();

  useEffect(() => {
    void ensureAuthReady().then((a) => setSession({ ready: true, mode: a.mode, signedIn: a.signedIn }));
  }, []);

  useEffect(() => {
    document.title = BRAND.hireName;
  }, []);

  if (!session.ready) {
    return (
      <div className="min-h-dvh">
        <HireHeader />
        <main id="main-content" className="container-page pt-10" aria-busy="true">
          <p className="sr-only" role="status">
            Loading {BRAND.hireName}
          </p>
          <div className="skeleton h-8 w-48" />
          <div className="skeleton mt-6 h-24 w-full max-w-2xl" />
        </main>
      </div>
    );
  }

  if (!session.signedIn) {
    return <Landing available={session.mode === "oidc"} />;
  }

  return (
    <ToastProvider>
      <Shell section={route.section}>
        {route.section === "today" && <Today />}
        {route.section === "jobs" && <Jobs />}
        {route.section === "pipeline" && <Pipeline jobId={route.jobId} />}
        {route.section === "interviews" && <MyInterviews />}
        {route.section === "settings" && (
          <Settings onSignedOut={() => setSession({ ready: true, mode: session.mode, signedIn: false })} />
        )}
      </Shell>
    </ToastProvider>
  );
}
