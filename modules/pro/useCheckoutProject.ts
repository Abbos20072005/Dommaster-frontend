'use client';

import { useQuery } from '@tanstack/react-query';

import { useAuth } from '@/modules/auth';
import { getProProjects } from '@/utils/api/requests';
import { useCheckoutStore, useProjectContextStore } from '@/utils/stores';

/** The project of the order being placed: the choice at checkout, else the project context. */
export const useCheckoutProject = () => {
  const { user } = useAuth();
  const { projectId, setProjectId } = useCheckoutStore();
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

  return { projects, value, setProjectId, isLoading: projectsQuery.isLoading };
};
