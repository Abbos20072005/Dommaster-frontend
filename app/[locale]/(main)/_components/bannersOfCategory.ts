const CATEGORY_MODELS = ['productcategory', 'productsubcategory', 'productitemcategory'];

/** A category page does not show the banner of another category. */
export const bannersOfCategory = <T extends Banner>(banners: T[], category?: string[]) =>
  category
    ? banners.filter(
        ({ link_type, content_type_info: info }) =>
          link_type !== 'category' ||
          (info && category[CATEGORY_MODELS.indexOf(info.model)] === String(info.id))
      )
    : banners;
