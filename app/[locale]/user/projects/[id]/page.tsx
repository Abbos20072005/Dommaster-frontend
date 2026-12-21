import type { Metadata } from 'next';

import { getTranslations } from 'next-intl/server';

import { AuthWrapper } from '@/modules/auth';

import { ProjectDetails } from '../_components/ProjectDetails';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();

  return { title: t('Project') };
}

const ProjectPage = () => (
  <AuthWrapper>
    <ProjectDetails />
  </AuthWrapper>
);

export default ProjectPage;
