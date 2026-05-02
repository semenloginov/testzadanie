import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class TelegramService {
  private readonly logger = new Logger(TelegramService.name);
  private readonly token = process.env.TELEGRAM_BOT_TOKEN || '';
  private readonly chatId = process.env.TELEGRAM_CHAT_ID || '';

  async sendMessage(text: string) {
    if (!this.token || this.token === 'your_telegram_bot_token_here') {
      this.logger.warn('Telegram token is not set. Message was not sent.');
      return;
    }

    if (!this.chatId || this.chatId === 'your_telegram_chat_id_here') {
      this.logger.warn('Telegram chat id is not set. Message was not sent.');
      return;
    }

    await axios.post(`https://api.telegram.org/bot${this.token}/sendMessage`, {
      chat_id: this.chatId,
      text,
    });
  }
}
