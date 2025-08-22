import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { FilterQuery, Model, Types } from 'mongoose'

import { Context, DEFAULT_CONTEXT } from '../decorators/context.decorator'
import { LocalizedDocument } from '../dto/localized-file.dto'
import { is_valid_locale } from '../utils/validate-local'

@Injectable()
export class BaseService<T> {
  constructor(@InjectModel('model') private model: Model<T>) {}

  get_localized_fields(): Set<string> {
    const localized_field = new Set<string>()

    for (const path of Object.keys(this.model.schema.paths)) {
      const parts = path.split('.')

      if (parts.length === 2 && is_valid_locale(parts[1])) {
        localized_field.add(parts[0])
      }
    }

    return localized_field
  }

  async create(data: Partial<T>): Promise<LocalizedDocument<T>> {
    const document = (await this.model.create(data)) as LocalizedDocument<T>

    return document
  }

  async list(
    filter: FilterQuery<T>,
    context: Context = DEFAULT_CONTEXT,
  ): Promise<LocalizedDocument<T>[]> {
    const { locale, skip = 0, limit, populate } = context

    const documents = await this.model
      .find<LocalizedDocument<T>>(filter)
      .populate(populate)
      .skip(skip)
      .limit(limit)

    documents.forEach((document) => {
      document.setLanguage?.(locale)

      if (populate && populate instanceof Array) {
        populate?.forEach?.((key) => {
          document[key]?.setLanguage?.(locale)
        })
      }
    })

    return documents
  }

  async find(
    filter: FilterQuery<T>,
    context: Context = DEFAULT_CONTEXT,
  ): Promise<LocalizedDocument<T>> {
    const { locale, populate, select } = context

    const document = await this.model
      .findOne<LocalizedDocument<T>>(filter)
      .populate(populate)
      .select(select)

    if (!document) return null

    document.setLanguage?.(locale)

    return document
  }

  async retrieve(
    id: string | Types.ObjectId,
    context: Context = DEFAULT_CONTEXT,
  ): Promise<LocalizedDocument<T> | null> {
    const { locale, populate } = context

    const document = await this.model
      .findById<LocalizedDocument<T>>(id)
      .populate(populate)

    if (!document) return null

    document.setLanguage?.(locale)

    return document
  }

  async update(
    id: string | Types.ObjectId,
    data: Partial<T>,
    context: Context = DEFAULT_CONTEXT,
  ): Promise<LocalizedDocument<T> | null> {
    const { locale } = context

    const document = await this.retrieve(id)

    if (!document) return null

    const localized_fields = this.get_localized_fields()

    for (const key in data) {
      if (localized_fields.has(key)) {
        document.set(`${key}.${locale}`, data[key])
      } else {
        document.set(key, data[key])
      }
    }

    await document.save()

    return this.retrieve(id, context)
  }

  async delete(id: string | Types.ObjectId): Promise<boolean> {
    await this.model.findByIdAndDelete(id)

    return true
  }
}
