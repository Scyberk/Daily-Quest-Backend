import { Controller, Get } from '@nestjs/common';

/** Liveness only: it does not check the database. */
@Controller('health')
export class HealthController {
  @Get()
  check() {
    return { status: 'ok' };
  }
}
