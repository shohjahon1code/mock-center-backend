export interface ForGoogleRequest extends Request {
  user?: {
    firstName: string
    lastName: string
    email: string
    picture: string
  }
}
