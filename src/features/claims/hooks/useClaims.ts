import { useQuery } from '@tanstack/react-query';
import { listClaims } from '../../../api/claimsAPI';

export const useClaims = () => useQuery({ 
    queryKey: ["claims"], queryFn: listClaims
});