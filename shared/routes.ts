import { z } from 'zod';
import { insertStormSchema, storms, adminAuthSchema } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
};

export const api = {
  storms: {
    list: {
      method: 'GET' as const,
      path: '/api/storms',
      responses: {
        200: z.array(z.custom<typeof storms.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/storms/:id',
      responses: {
        200: z.custom<typeof storms.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/storms',
      input: insertStormSchema,
      responses: {
        201: z.custom<typeof storms.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/storms/:id',
      responses: {
        204: z.void(),
        401: errorSchemas.unauthorized,
        404: errorSchemas.notFound,
      },
    },
  },
  admin: {
    verify: {
      method: 'POST' as const,
      path: '/api/admin/verify',
      input: adminAuthSchema,
      responses: {
        200: z.object({ success: z.boolean() }),
        401: errorSchemas.unauthorized,
      },
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}

export type StormInput = z.infer<typeof api.storms.create.input>;
export type StormResponse = z.infer<typeof api.storms.create.responses[201]>;
