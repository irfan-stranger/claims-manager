import { ClaimsPage } from "./features/claims/claimsPage";
import { DemoControls } from "./components/demoControls";

export default function App() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-6 py-4 md:flex-row md:items-center md:justify-between mt-3 md:mt-0">
          <div className="text-left">
            <h1 className="text-4xl font-semibold mb-2">Claims Manager</h1>
            <p className="text-sm text-slate-600">
              Work the claims closest to their SLA first.
            </p>
          </div>
          <DemoControls />
        </div>
      </header>

      <main className="mx-auto max-w-6xl p-6">
        <ClaimsPage />
      </main>
    </div>
  );
}