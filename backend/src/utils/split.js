import { badRequest } from './http.js'

/**
 * Validate the internal split of a class price into
 * teacher / advertising / commission 1 / commission 2.
 * The four parts must be non-negative whole numbers that add up to exactly the
 * class amount, so the total can never exceed (or fall short of) what is charged.
 * Returns the normalised amounts, ready for the DB.
 */
export function parseSplit(price, body) {
  const total = Number(price ?? 0)
  if (!Number.isInteger(total) || total < 0) throw badRequest('Class amount must be a whole number')
  const parts = {
    teacherAmount: body.teacherAmount,
    adAmount: body.adAmount,
    commission1Amount: body.commission1Amount,
    commission2Amount: body.commission2Amount,
  }
  const out = {}
  for (const [k, v] of Object.entries(parts)) {
    const n = Number(v === undefined || v === null || v === '' ? 0 : v)
    if (!Number.isInteger(n) || n < 0) throw badRequest(`${k} must be a non-negative whole number`)
    out[k] = n
  }
  const sum = out.teacherAmount + out.adAmount + out.commission1Amount + out.commission2Amount
  if (sum !== total)
    throw badRequest(
      `Teacher + advertising + commission 1 + commission 2 (${sum}) must equal the class amount (${total})`
    )
  return out
}
