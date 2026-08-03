import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

import { ValidationPipe } from '@nestjs/common';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';


import { Transport, MicroserviceOptions } from '@nestjs/microservices';
import { join } from 'path';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(
    new ValidationPipe(),
  );

  app.useGlobalInterceptors(
    new ResponseInterceptor(),
  );

  app.useGlobalFilters(
    new HttpExceptionFilter(),
  );

  const config = new DocumentBuilder()
    .setTitle('User Service API')
    .setDescription('NestJS User Service')
    .setVersion('1.0')
    .build();

  const document =
    SwaggerModule.createDocument(app, config);

  SwaggerModule.setup(
    'api/docs',
    app,
    document,
  );

  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.GRPC,

    options: {
      package: 'user',

      protoPath: join(
        process.cwd(),
        '../proto/user.proto',
      ),

      url:  `${process.env.GRPC_HOST}:${process.env.GRPC_PORT}`,
    },
  });

  await app.startAllMicroservices();

  await app.listen(process.env.PORT ?? 3001);
}
bootstrap();
