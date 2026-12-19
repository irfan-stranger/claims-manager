import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateClaim } from "../../../api/claimsAPI";
import type { Claim, ClaimPatch } from "../types";

type Context = { previous: Claim[] | undefined };

export function useUpdateClaim() {
  const queryClient = useQueryClient();

  return useMutation<Claim, Error, ClaimPatch, Context>({
    mutationFn: updateClaim,

    onMutate: async (patch) => {
      await queryClient.cancelQueries({ queryKey: ["claims"] });
      const previous = queryClient.getQueryData<Claim[]>(["claims"]);
      queryClient.setQueryData<Claim[]>(["claims"], (old) =>
        old?.map((claim) =>
          claim.id === patch.id ? { ...claim, ...patch } : claim
        )
      );
      return { previous };
    },

    onError: (_error, _patch, context) => {
      queryClient.setQueryData(["claims"], context?.previous);
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["claims"] });
    },
  });
}