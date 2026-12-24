import { ApiError } from '@/api/client'

/** For deletes: a 404 means it was already deleted elsewhere, which counts as success. */
export async function ignoreNotFound(request: Promise<unknown>): Promise<void> {
  try {
    await request
  }
  catch (error) {
    if (!(error instanceof ApiError && error.status === 404))
      throw error
  }
}
