import Fastify from 'fastify';
import fastifyCors from '@fastify/cors';
import fastifySwagger from '@fastify/swagger';
import fastifySwaggerUi from '@fastify/swagger-ui';
import fastifyJwt from '@fastify/jwt';
import { serializerCompiler, validatorCompiler, ZodTypeProvider } from 'fastify-type-provider-zod';
import dotenv from "dotenv";
import { userRoutes } from './routes/userRoutes';
import { walletAccountRoutes } from './routes/walletAccountRoutes';
import { historyRoutes } from './routes/historyRoutes';


dotenv.config();

const app = Fastify().withTypeProvider<ZodTypeProvider>();

app.setValidatorCompiler(validatorCompiler);
app.setSerializerCompiler(serializerCompiler);

app.register(fastifyCors, { origin: '*' });

app.register(fastifyJwt, { secret: process.env.JWT_SECRET || 'supersecret' });

app.decorate("authenticate", async (request: any, reply: any) => {
  try {
    await request.jwtVerify();
  } catch (err) {
    reply.code(401).send({ error: 'Unauthorized' });
  }
});

app.register(fastifySwagger, {
  openapi: {
    info: {
      title: 'Typed API',
      version: '1.0.0',
    }
  }
});

app.register(fastifySwaggerUi, {
  routePrefix: '/docs'
});

app.register(userRoutes);
app.register(walletAccountRoutes);
app.register(historyRoutes)


const start = async () => {
  try {
    await app.listen({ port: 3000 });
    console.log('HTTP server running at http://localhost:3000');
  } catch (error) {
    app.log.error(error);
    process.exit(1);
  }
};

start();
