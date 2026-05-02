import { Module } from '@nestjs/common';
import { HealthController } from './health.controller';
import { RabbitmqConsumerService } from './rabbitmq/rabbitmq.consumer';
import { TelegramService } from './telegram/telegram.service';

@Module({
  controllers: [HealthController],
  providers: [RabbitmqConsumerService, TelegramService],
})
export class AppModule {}
