import { Document } from 'mongoose'

export type QuestionAnswers = Record<string, string | string[]>

export type MongooseDocument<T> = T & Document
