export interface ApiResponse<T> {
  data: T;
  meta?: ApiMeta;
  error?: null;
}

export interface ApiError {
  data: null;
  meta?: ApiMeta;
  error: {
    message: string;
    code: string;
    statusCode: number;
  };
}

export interface ApiMeta {
  page?: number;
  limit?: number;
  total?: number;
  totalPages?: number;
}

export interface PaginationQuery {
  page?: number;
  limit?: number;
}
