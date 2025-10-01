import 'fastify-jwt';

declare module 'fastify' {
  interface FastifyRequest {
    jwtSign(payload: object, options?: any): Promise<string>;
    jwtVerify(): Promise<any>;
  }
}