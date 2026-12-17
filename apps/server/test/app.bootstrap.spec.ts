import 'reflect-metadata';
import { createApp } from '../src/app.factory';

describe('createApp', () => {
  it('initialises the application with an HTTP platform', async () => {
    const app = await createApp();
    await app.init();

    expect(app.getHttpServer()).toBeDefined();
    await app.close();
  });
});
