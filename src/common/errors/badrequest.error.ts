import { BadRequestException } from '@nestjs/common'

import { capitalize } from '../utils/capitalize'

export class BadRequestError extends BadRequestException {
  constructor(resource: string, data: Record<string, any> = {}) {
    const resource_name = capitalize(resource)
    const message = `${resource_name} not found`
    const response = {
      message,
      error: 'bad_request_error',
      data: {
        resource,
        ...data,
      },
    }

    super(response)
  }
}
