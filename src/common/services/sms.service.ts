import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import axios from 'axios'

@Injectable()
export class SmsService {
  private readonly api_url: string
  private readonly api_key: string
  private readonly api_secret: string

  constructor(private readonly configService: ConfigService) {
    this.api_key = configService.get('sms_api_key')
    this.api_url = configService.get('sms_api_url')
    this.api_secret = configService.get('sms_api_secret')
  }

  async sendMessage(message: string, phone_number: string): Promise<void> {
    const headers = {
      'Content-Type': 'application/json',
      'api-key': this.api_key,
      'api-secret': this.api_secret,
    }

    const response = await axios.post(
      this.api_url,
      { message, phone_number },
      { headers },
    )
    console.log(response.data)
    return response.data
  }
}
