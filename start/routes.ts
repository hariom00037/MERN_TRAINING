/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
|
| The routes file is used for defining the HTTP routes.
|
*/

const AuthController = () => import('#controllers/auth_controller')
const EmployeesController = () => import('#controllers/employees_controller')
import router from '@adonisjs/core/services/router'
import { middleware } from './kernel.js'

router.get('/', async () => {
  return {
    hello: 'world',
  }
})
router.group(() => {
  router.get('/employee', [EmployeesController, 'index'])
  router.get('/employee/create', [EmployeesController, 'create'])
  router.get('/employee/:id', [EmployeesController, 'edit'])
})
router
  .group(() => {
    router.post('/employee', [EmployeesController, 'store'])
    router.put('/employee/:id', [EmployeesController, 'update'])
    router.delete('/employee/:id', [EmployeesController, 'destroy'])
  })
  .use(middleware.auth())

router.get('/verify-email/:id', [AuthController, 'verifyEmail']).as('auth.verifyEmail')

router.post('/register', [AuthController, 'register']).as('auth.register')

router.post('/login', [AuthController, 'login']).as('auth.login')

router.get('/me', [AuthController, 'me']).as('auth.me')

router.delete('/logout', [AuthController, 'logout']).as('auth.logout').use(middleware.auth())
router.get('/uploads/*', [AuthController, 'uploadFile'])
router
  .get('/admin/dashboard', async () => {
    return { messages: 'hello i am admin' }
  })
  .use([middleware.auth(), middleware.role(['admin'])])

router
  .get('/user/dashboard', async () => {
    return { message: 'hello i am user' }
  })
  .use([middleware.auth(), middleware.role(['user'])])
