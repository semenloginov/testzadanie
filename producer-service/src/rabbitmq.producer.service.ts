import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import * as amqp from 'amqplib';
import { Channel, ChannelModel } from 'amqplib';

@Injectable()
export class RabbitmqProducerService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RabbitmqProducerService.name);

  private readonly url = process.env.RABBITMQ_URL || 'amqp://guest:guest@rabbitmq:5672';
  private readonly exchange = process.env.RABBITMQ_EXCHANGE || 'events.exchange';
  private readonly routingKey = process.env.RABBITMQ_ROUTING_KEY || 'events.created';

  private connection?: ChannelModel;
  private channel?: Channel;

  async onModuleInit() {
    this.connection = await amqp.connect(this.url);
    this.channel = await this.connection.createChannel();

    this.connection.on('error', (error) => {
      this.logger.error('RabbitMQ connection error', error);
    });

    this.connection.on('close', () => {
      this.logger.warn('RabbitMQ connection closed');
    });

    await this.channel.assertExchange(this.exchange, 'direct', { durable: true });
    this.logger.log('Connected to RabbitMQ');
  }

  async publish(payload: Record<string, unknown>) {
    if (!this.channel) {
      throw new Error('RabbitMQ channel is not ready');
    }

    const buffer = Buffer.from(JSON.stringify(payload));
    this.channel.publish(this.exchange, this.routingKey, buffer, {
      persistent: true,
      contentType: 'application/json',
    });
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
