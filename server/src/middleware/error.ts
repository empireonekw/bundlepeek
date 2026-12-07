import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError } from 'zod';
import { HttpError } from '../utils/HttpError';

export const notFound: RequestHandler = (_req, _res, next) => next(new HttpError(404, 'Not found'));

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  let status = 500;
  let message = 'Something went wrong. Please try again.';

  if (err instanceof HttpError) {
    status = err.status;
    message = err.message;
  } else if (err instanceof ZodError) {
    status = 400;
    message = err.issues.map((i) => `${i.path.join('.') || 'input'}: ${i.message}`).join('; ');
  } else if (err?.name === 'CastError') {
    status = 400;
    message = 'Invalid id';
  } else if (err?.code === 11000) {
    status = 409;
    message = 'That record already exists';
  } else if (err?.type === 'entity.parse.failed') {
    status = 400;
    message = 'Invalid JSON body';
  }

  if (status >= 500) console.error(err);
  res.status(status).json({ message });
};
