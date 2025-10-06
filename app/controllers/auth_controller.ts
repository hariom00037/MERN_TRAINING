import User from '#models/user'
import { loginValidator, registerValidator } from '#validators/auth'
import { HttpContext } from '@adonisjs/core/http'

import { ServiceProviderService } from '#services/service_provider_service'
import { MultipartFile } from '@adonisjs/core/bodyparser'
import { sep, normalize } from 'node:path'
import app from '@adonisjs/core/services/app'
const PATH_TRAVERSAL_REGEX = /(?:^|[\\/])\.\.(?:[\\/]|$)/
// import { MultipartFile } from '@adonisjs/core/bodyparser'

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
    data.role = data.role ?? 'user'
    if (data.role === 'admin') {
      return response.badRequest({ message: 'admin cannot register' })
    }
    const avtarFile: MultipartFile | null = request.file('avatar', {
      size: '5mb',
      extnames: ['jpg', 'png', 'jpeg'],
    })
    console.log(avtarFile)

    if (avtarFile && !avtarFile.isValid) {
      return response.badRequest(avtarFile.errors)
    }
    await ServiceProviderService.registerUser(data, avtarFile ?? undefined)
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

  async uploadFile({ request, response }: HttpContext) {
    const filePath = request.param('*').join(sep)
    const normalizedPath = normalize(filePath)

    if (PATH_TRAVERSAL_REGEX.test(normalizedPath)) {
      return response.badRequest('Malformed path')
    }

    const absolutePath = app.makePath(
      '/Users/dell/Desktop/Code/Adonis/authentication1/public/uploads/avtars',
      normalizedPath
    )
    return response.download(absolutePath)
  }
}
