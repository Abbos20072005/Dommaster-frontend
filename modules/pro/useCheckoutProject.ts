'use client';

import { useQuery } from '@tanstack/react-query';

import { useAuth } from '@/modules/auth';
import { getProjectEstimates } from '@/modules/estimate/api';
import { getProProjects } from '@/utils/api/requests';
import { useCheckoutStore, useProjectContextStore } from '@/utils/stores';

/** The project of the order being placed: the choice at checkout, else the project context. */
export const useCheckoutProject = () => {
  const { user } = useAuth();
  const { projectId, setProjectId, estimateId, setEstimateId } = useCheckoutStore();
  const contextId = useProjectContextStore((state) => state.project?.id ?? null);

  const projectsQuery = useQuery({
    queryKey: ['pro', 'projects', 'active'],
    enabled: !!user,
    staleTime: 0,
    queryFn: () => getProProjects({ status: 'active' })
  });
  const projects = projectsQuery.data?.data.result ?? [];

  const wanted = projectId === undefined ? contextId : projectId;
  // an archived or deleted project is not offered: the backend answers 400 for it
  const value =
    wanted !== null && projects.some((project) => project.id === wanted) ? wanted : null;

  const estimatesQuery = useQuery({
    queryKey: ['pro', 'estimates', String(value)],
    enabled: value !== null,
    staleTime: 0,
    queryFn: () => getProjectEstimates(value!)
  });
  // an archived estimate takes no orders
  const estimates = (
    value !== null ? (estimatesQuery.data?.data.result.estimates ?? []) : []
  ).filter((item) => item.status !== 'archived');
  const estimate = estimates.some((item) => item.id === estimateId) ? estimateId : null;

  return {
    projects,
    value,
    setProjectId,
    estimates,
    estimate,
    setEstimateId,
    isLoading: projectsQuery.isLoading
  };
};
