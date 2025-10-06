import Employee from '#models/employee'
import { employeeValidator } from '#validators/employee'

import type { HttpContext } from '@adonisjs/core/http'

export default class EmployeesController {
  /**
   * Display a list of resource
   */
  async index({ response }: HttpContext) {
    const employee = await Employee.all()
    return response.status(200).json({ message: 'successfuly find all employee', employee })
  }

  /**
   * Display form to create a new record
   */
  async create({}: HttpContext) {}

  /**
   * Handle form submission for the create action
   */
  async store({ request, response }: HttpContext) {
    try {
      const payload = await employeeValidator.validate(request.all())
      const employee = new Employee()
      employee.merge(payload)
      await employee.save()
      return response.json({ message: 'Employee successfuly created', employee })
    } catch (err) {
      return response.badRequest({ message: 'something went wron', err })
    }
  }

  /**
   * Show individual record
   */
  async show({ request, response }: HttpContext) {
    const employee = await Employee.findByOrFail(request.param('id'))
    return response.json({ employee })
  }

  /**
   * Edit individual record
   */
  async edit({}: HttpContext) {}

  /**
   * Handle form submission for the edit action
   */
  async update({ request, response, auth }: HttpContext) {
    try {
      const user = auth.user!
      const employee = await Employee.findByOrFail(request.param('id'))
      const isOwner = user.id === employee.user_id
      if (!isOwner) {
        throw new Error(
          'you are not owner for for this employee that why you can not updete this employee'
        )
      }
      const payload = await employeeValidator.validate(request.all())

      employee.merge(payload)
      await employee.save()
      return response.json({ message: 'user update succefully', employee })
    } catch (err) {
      return response.badRequest({ message: 'something went wrong', err })
    }
  }

  /**
   * Delete record
   */
  async destroy({ request, response, auth }: HttpContext) {
    try {
      const user = auth.user!
      const employee = await Employee.findByOrFail(request.param('id'))
      const isOwner = user.id === employee.user_id
      if (!isOwner) {
        throw new Error(
          'you are not owner for for this employee that why you can not updete this employee'
        )
      }
      await employee.delete()
      return response.json({ message: 'employee deleted successfull' })
    } catch (err) {
      return response.badRequest({ message: 'Employee not foud or not exist', err })
    }
  }
}
