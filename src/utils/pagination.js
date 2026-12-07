export const buildPaginationMeta = (totalRecords, page, limit) => {
  const totalPages = Math.ceil(totalRecords / limit);
                    //          50 / 10 = 5

  return {
    totalRecords,
    totalPages,
    currentPage: page,
    limit,
    hasNextPage: page < totalPages, //2 < 5 = true
    hasPreviousPage: page > 1, // 2 > 1 true
  };
};
