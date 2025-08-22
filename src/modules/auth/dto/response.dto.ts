import { Expose } from 'class-transformer'

export class SignInResponseDTO {
  @Expose()
  access_token: string
}

export class OTPResponseDTO {
  @Expose()
  code_hash: string
}
