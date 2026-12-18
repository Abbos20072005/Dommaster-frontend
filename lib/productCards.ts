/**
 * The products of a carousel for the server's first render: a card shows the name, the price, the
 * rating and the pictures only, but the whole product (description, characteristics, meta texts)
 * went into the page for every card, ~70 KB of the HTML (BLD-733). The browser asks again and
 * replaces them with the whole ones.
 */
export const forCards = (response: ProductsResponse | null): ProductsResponse | null =>
  response && {
    ...response,
    result: {
      ...response.result,
      content: response.result.content.map((product) => ({
        ...product,
        description: null,
        short_description: null,
        meta_title: null,
        meta_description: null,
        characteristics: [],
        comment_ratings: null
      }))
    }
  };
