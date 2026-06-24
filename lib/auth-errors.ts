export type ApiErrorPayload = {
  message: string;
  code?: string;
  userId?: string;
  publishAt?: string;
  statusCode?: number;
};

export function parseApiError(data: any, statusCode?: number): ApiErrorPayload {
  const rawMessage = data?.message;
  if (rawMessage && typeof rawMessage === 'object') {
    return {
      message: rawMessage.message || data?.error || 'Something went wrong',
      code: rawMessage.code,
      userId: rawMessage.userId,
      publishAt: rawMessage.publishAt,
      statusCode: statusCode ?? data?.statusCode,
    };
  }
  return {
    message:
      (typeof rawMessage === 'string' && rawMessage) ||
      data?.error ||
      'Something went wrong',
    statusCode: statusCode ?? data?.statusCode,
  };
}

export class ApiRequestError extends Error {
  code?: string;
  userId?: string;
  publishAt?: string;
  statusCode?: number;

  constructor(payload: ApiErrorPayload) {
    super(payload.message);
    this.name = 'ApiRequestError';
    this.code = payload.code;
    this.userId = payload.userId;
    this.publishAt = payload.publishAt;
    this.statusCode = payload.statusCode;
  }
}
