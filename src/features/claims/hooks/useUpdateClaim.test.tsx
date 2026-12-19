import { renderHook, act, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { vi } from "vitest";
import { useUpdateClaim } from "./useUpdateClaim";
import * as api from "../../../api/claimsAPI";
import type { Claim } from "../types";

vi.mock("../../../api/claimsAPI");

const claim: Claim = {
  id: "CLM-1", policyHolder: "Test", type: "Auto", amount: 100,
  status: "new", severity: "low", assignee: null,
  slaDueAt: "2026-01-10T00:00:00Z", filedAt: "2026-01-01T00:00:00Z", notes: [],
};

function setup() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  queryClient.setQueryData(["claims"], [claim]);
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  return { queryClient, ...renderHook(() => useUpdateClaim(), { wrapper }) };
}

const assigneeInCache = (qc: QueryClient) =>
  qc.getQueryData<Claim[]>(["claims"])![0].assignee;

it("shows the change immediately, before the server answers", async () => {
  let finish!: (c: Claim) => void;
  vi.mocked(api.updateClaim).mockReturnValue(new Promise((resolve) => (finish = resolve)));

  const { queryClient, result } = setup();
  act(() => result.current.mutate({ id: "CLM-1", assignee: "Me" }));

  await waitFor(() => expect(assigneeInCache(queryClient)).toBe("Me"));
  finish({ ...claim, assignee: "Me" });
});

it("rolls back when the server fails", async () => {
  vi.mocked(api.updateClaim).mockRejectedValue(new Error("Update failed."));

  const { queryClient, result } = setup();
  act(() => result.current.mutate({ id: "CLM-1", assignee: "Me" }));

  await waitFor(() => expect(result.current.isError).toBe(true));
  expect(assigneeInCache(queryClient)).toBeNull();
});