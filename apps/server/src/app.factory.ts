import { NestFactory } from '@nestjs/core';
import { NestNodeApplication, NodeAdapter } from '@nestjs/platform-node';
import { AppModule } from './app.module';

export function createApp(): Promise<NestNodeApplication> {
  return NestFactory.create<NestNodeApplication>(AppModule, new NodeAdapter());
}
