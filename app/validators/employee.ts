import vine from '@vinejs/vine'
export const employeeValidator = vine.compile(
  vine.object({
    name: vine.string().trim().minLength(2).maxLength(50),
    field: vine.string().trim().minLength(2).maxLength(50),
    contact: vine.number(),
  })
)
