// Component tests retain their query fixtures; paging lifecycle is tested using
// the real hook in paginated-query.test.mjs.
export const paginatedQueryMock = deps => ({ usePaginatedQuery: (options, page, setPage) => {
  const result = deps['@tanstack/react-query'].useQuery(options);
  return { ...result, displayPage: page, changePage: setPage };
} });
