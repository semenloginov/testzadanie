import { Body, Controller, Get, Post } from '@nestjs/common';
import { RabbitmqProducerService } from './rabbitmq.producer.service';

@Controller()
export class EventsController {
  constructor(private readonly producer: RabbitmqProducerService) {}

  @Get('health')
  health() {
    return { ok: true, service: 'producer-service' };
  }

  @Post('events')
  async createEvent(@Body() body: Record<string, unknown>) {
    await this.producer.publish(body);
    return { ok: true, sent: body };
  }
}
