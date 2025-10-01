import User from '#models/user'
import { loginValidator, registerValidator } from '#validators/auth'
import { HttpContext } from '@adonisjs/core/http'

import { ServiceProviderService } from '#services/service_provider_service'

export default class AuthController {
  async verifyEmail({ params, response }: HttpContext) {
    const user = await User.find(params.id)

    await ServiceProviderService.verifyEmail(user)

    return response.json({ message: 'Email verified successfully!' })
  }

  async login({ request, response }: HttpContext) {
    const { email, password } = await request.validateUsing(loginValidator)
    const { token, user } = await ServiceProviderService.loginUser(email, password)
    return response.ok({
      message: 'Login successful',
      user: {
        id: user.id,
        email: user.email,
      },
      token: token.token,
    })
  }

  async logout({ auth }: HttpContext) {
    const user = auth.user!

    await User.accessTokens.delete(user, user.currentAccessToken.identifier)

    return { message: 'success' }
  }

  async register({ request, response }: HttpContext) {
    const data = await request.validateUsing(registerValidator)
    await ServiceProviderService.registerUser(data)
    return response.json({
      message: 'Registration successful. Please check your email to verify your account.',
    })
  }

  async me({ auth }: HttpContext) {
    await auth.check()

    return {
      user: auth.user,
    }
  }
}
