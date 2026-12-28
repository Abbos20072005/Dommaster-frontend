'use client';

import { FolderKanbanIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { Link } from '@/i18n/navigation';
import { useCheckoutProject } from '@/modules/pro';

const NONE = 'none';

/** «Loyihaga biriktirish (ixtiyoriy)»: all the items of the order go into the chosen project. */
export const ProjectCard = () => {
  const t = useTranslations();
  const { projects, value, setProjectId, estimates, estimate, setEstimateId, isLoading } =
    useCheckoutProject();

  if (isLoading) return null;

  return (
    <Card variant='subtle'>
      <CardHeader className='pb-3'>
        <div className='flex items-center gap-2'>
          <FolderKanbanIcon className='text-primary size-5' />
          <CardTitle className='md:text-xl'>{t('Attach to project')}</CardTitle>
        </div>
      </CardHeader>
      <CardContent className='grid gap-2'>
        {projects.length ? (
          <>
            <Select
              value={value === null ? NONE : String(value)}
              onValueChange={(next) => setProjectId(next === NONE ? null : Number(next))}
            >
              <SelectTrigger aria-label={t('Attach to project')} className='w-full sm:max-w-sm'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={NONE}>{t('No project')}</SelectItem>
                {projects.map((project) => (
                  <SelectItem key={project.id} value={String(project.id)}>
                    {project.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {!!estimates.length && (
              <Select
                value={estimate === null ? NONE : String(estimate)}
                onValueChange={(next) => setEstimateId(next === NONE ? null : Number(next))}
              >
                <SelectTrigger aria-label={t('Estimate')} className='mt-2 w-full'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE}>{t('Without estimate')}</SelectItem>
                  {estimates.map((item) => (
                    <SelectItem key={item.id} value={String(item.id)}>
                      {item.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            <p className='text-muted-foreground text-xs'>{t('Project order hint')}</p>
          </>
        ) : (
          <Link className='text-primary text-sm font-bold' href='/user/projects'>
            {t('Create a project')}
          </Link>
        )}
      </CardContent>
    </Card>
  );
};
