import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'

export default class RoleMiddleware {
  async handle(ctx: HttpContext, next: NextFn, allowRole: string[]) {
    /**
     * Middleware logic goes here (before the next call)
     */
    console.log(ctx)
    const user = ctx.auth.user
    if (!user) {
      return ctx.response.unauthorized({ messages: 'user must be logged in' })
    }

    if (!allowRole.includes(user.role)) {
      return ctx.response.forbidden({ messages: 'access denide' })
    }

    /**
     * Call next method in the pipeline and return its output
     */
    const output = await next()
    return output
  }
}
