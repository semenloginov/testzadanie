import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import * as amqp from 'amqplib';
import { Channel, ChannelModel, ConsumeMessage } from 'amqplib';
import { TelegramService } from '../telegram/telegram.service';

@Injectable()
export class RabbitmqConsumerService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RabbitmqConsumerService.name);

  private readonly url = process.env.RABBITMQ_URL || 'amqp://guest:guest@rabbitmq:5672';
  private readonly exchange = process.env.RABBITMQ_EXCHANGE || 'events.exchange';
  private readonly queue = process.env.RABBITMQ_QUEUE || 'events.queue';
  private readonly routingKey = process.env.RABBITMQ_ROUTING_KEY || 'events.created';
  private readonly prefetch = Number(process.env.CONSUMER_PREFETCH || 5);

  private connection?: ChannelModel;
  private channel?: Channel;

  constructor(private readonly telegramService: TelegramService) {}

  async onModuleInit() {
    this.connection = await amqp.connect(this.url);
    this.channel = await this.connection.createChannel();

    this.connection.on('error', (error) => {
      this.logger.error('RabbitMQ error', error);
    });

    this.connection.on('close', () => {
      this.logger.warn('RabbitMQ connection closed');
    });

    await this.channel.assertExchange(this.exchange, 'direct', { durable: true });
    await this.channel.assertQueue(this.queue, { durable: true });
    await this.channel.bindQueue(this.queue, this.exchange, this.routingKey);
    await this.channel.prefetch(this.prefetch);

    await this.channel.consume(this.queue, async (message) => {
      await this.handleMessage(message);
    });

    this.logger.log('Consumer is listening for RabbitMQ messages');
  }

  private async handleMessage(message: ConsumeMessage | null) {
    if (!message) {
      return;
    }

    if (!this.channel) {
      this.logger.error('RabbitMQ channel is not ready');
      return;
    }

    try {
      const content = JSON.parse(message.content.toString());
      this.logger.log(`Received message: ${JSON.stringify(content)}`);

      const telegramText = this.formatTelegramMessage(content);
      await this.telegramService.sendMessage(telegramText);

      this.channel.ack(message);
    } catch (error) {
      this.logger.error('Failed to process message', error);
      this.channel.nack(message, false, false);
    }
  }

  private formatTelegramMessage(content: unknown) {
    return `Новое событие:\n${JSON.stringify(content, null, 2)}`;
  }

  async onModuleDestroy() {
    if (this.channel) {
      await this.channel.close().catch(() => undefined);
    }

    if (this.connection) {
      await this.connection.close().catch(() => undefined);
    }
  }
}
