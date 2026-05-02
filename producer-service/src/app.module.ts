import { Module } from '@nestjs/common';
import { EventsController } from './events.controller';
import { RabbitmqProducerService } from './rabbitmq.producer.service';

@Module({
  controllers: [EventsController],
  providers: [RabbitmqProducerService],
})
export class AppModule {}
