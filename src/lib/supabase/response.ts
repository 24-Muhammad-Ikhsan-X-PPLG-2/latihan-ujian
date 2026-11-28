export function errorResponse(message: string) {
  return {
    error: true,
    message,
  };
}

export function successResponse<T = undefined>(data?: T) {
  return {
    error: false,
    message: "Success",
    data,
  };
}
