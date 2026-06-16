import {
  PipeTransform,
  Injectable,
  BadRequestException,
} from '@nestjs/common';
import { ZodSchema, ZodError } from 'zod';

function isZodError(error: unknown): error is ZodError {
  return (
    error instanceof ZodError ||
    (error !== null &&
      typeof error === 'object' &&
      (error as { name?: unknown }).name === 'ZodError' &&
      Array.isArray((error as { errors?: unknown }).errors))
  );
}

@Injectable()
export class ZodValidationPipe implements PipeTransform {
  constructor(private schema: ZodSchema) {}

  transform(value: unknown) {
    try {
      return this.schema.parse(value);
    } catch (error) {
      if (isZodError(error)) {
        const messages = (error as ZodError).errors.map(
          (err) => `${err.path.join('.')}: ${err.message}`,
        );
        throw new BadRequestException({
          message: 'Validation failed',
          errors: messages,
        });
      }
      throw new BadRequestException('Validation failed');
    }
  }
}
