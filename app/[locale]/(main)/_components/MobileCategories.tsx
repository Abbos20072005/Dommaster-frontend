import { BaseLayout } from '@/components/layout';
import { getCategories } from '@/utils/api/requests';

import { CategoryTiles } from './CategoryTiles';

/**
 * The main categories under the banner (BLD-447): 6 tiles in 3 columns on the phone, 4 columns on
 * the tablet, all of them in one row (no scroll) on the laptop. The tile is the one of the old
 * `PopularCategoriesSection` (508b574).
 */
export const MobileCategories = async () => {
  // a failed request must not break the whole home page
  const response = await getCategories({ config: { params: { is_main: true } } }).catch(() => null);
  if (!response) return null;
  const categories = response.data.result;

  if (!categories.length) return null;

  return (
    <BaseLayout>
      <CategoryTiles initial={categories} />
    </BaseLayout>
  );
};
