import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { vi, beforeEach } from "vitest";
import { ClaimsPage } from "./claimsPage";
import * as api from "../../api/claimsAPI";
import { makeClaim } from "../../test/factories";

vi.mock("../../api/claimsAPI");

const claims = [
  makeClaim({ id: "CLM-1", policyHolder: "Ayesha Khan" }),
  makeClaim({ id: "CLM-2", policyHolder: "Daniel Moore" }),
];

function renderPage(url = "/") {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[url]}>
        <ClaimsPage />
      </MemoryRouter>
    </QueryClientProvider>
  );
}

beforeEach(() => {
  vi.resetAllMocks();
});

it("shows a loading skeleton, then the claims", async () => {
  vi.mocked(api.listClaims).mockResolvedValue(claims);
  renderPage();

  expect(screen.getByRole("status", { name: /loading claims/i })).toBeInTheDocument();

  const table = await screen.findByRole("table");
  expect(within(table).getByText("CLM-1")).toBeInTheDocument();
  expect(within(table).getByText("CLM-2")).toBeInTheDocument();
});

it("shows an error and recovers when Retry is clicked", async () => {
  const user = userEvent.setup();
  vi.mocked(api.listClaims)
    .mockRejectedValueOnce(new Error("Could not load claims."))
    .mockResolvedValueOnce(claims);
  renderPage();

  expect(await screen.findByRole("alert")).toHaveTextContent("Could not load claims.");

  await user.click(screen.getByRole("button", { name: /retry/i }));

  expect(await screen.findByRole("table")).toBeInTheDocument();
});

it("shows the no-matches empty state and clears it", async () => {
  const user = userEvent.setup();
  vi.mocked(api.listClaims).mockResolvedValue(claims);
  renderPage("/?q=zzz");

  expect(await screen.findByText(/no claims match your filters/i)).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: /clear filters/i }));

  expect(await screen.findByRole("table")).toBeInTheDocument();
});

it("shows a different empty state when there are no claims at all", async () => {
  vi.mocked(api.listClaims).mockResolvedValue([]);
  renderPage();

  expect(await screen.findByText(/no claims to manager/i)).toBeInTheDocument();
  expect(screen.queryByRole("search")).not.toBeInTheDocument();
});