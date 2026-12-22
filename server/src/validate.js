export const VALID_STATUSES = ['todo', 'in-progress', 'done'];
export const VALID_PRIORITIES = ['low', 'medium', 'high'];
export const VALID_CATEGORIES = ['Frontend', 'Backend', 'Design', 'Testing', 'General'];

/**
 * Validates and normalizes a task creation or partial update payload.
 * Returns { value, error }.
 */
export function validateTaskPayload(body, { partial = false } = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { error: 'Request body must be a JSON object.' };
  }

  const normalized = {};

  if (!partial || body.title !== undefined) {
    if (typeof body.title !== 'string' || body.title.trim().length < 2) {
      return { error: 'Title is required and must be at least 2 characters.' };
    }
    if (body.title.trim().length > 100) {
      return { error: 'Title cannot exceed 100 characters.' };
    }
    normalized.title = body.title.trim();
  }

  if (body.description !== undefined) {
    if (typeof body.description !== 'string') {
      return { error: 'Description must be a string.' };
    }
    if (body.description.trim().length > 500) {
      return { error: 'Description cannot exceed 500 characters.' };
    }
    normalized.description = body.description.trim();
  } else if (!partial) {
    normalized.description = '';
  }

  if (body.status !== undefined) {
    if (!VALID_STATUSES.includes(body.status)) {
      return { error: `Status must be one of: ${VALID_STATUSES.join(', ')}.` };
    }
    normalized.status = body.status;
  } else if (!partial) {
    normalized.status = 'todo';
  }

  if (body.priority !== undefined) {
    if (!VALID_PRIORITIES.includes(body.priority)) {
      return { error: `Priority must be one of: ${VALID_PRIORITIES.join(', ')}.` };
    }
    normalized.priority = body.priority;
  } else if (!partial) {
    normalized.priority = 'medium';
  }

  if (body.category !== undefined) {
    if (!VALID_CATEGORIES.includes(body.category)) {
      return { error: `Category must be one of: ${VALID_CATEGORIES.join(', ')}.` };
    }
    normalized.category = body.category;
  } else if (!partial) {
    normalized.category = 'General';
  }

  if (body.dueDate !== undefined) {
    if (body.dueDate !== '' && body.dueDate !== null) {
      if (typeof body.dueDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(body.dueDate)) {
        return { error: 'Due date must use YYYY-MM-DD format.' };
      }
      normalized.dueDate = body.dueDate;
    } else {
      normalized.dueDate = '';
    }
  } else if (!partial) {
    normalized.dueDate = '';
  }

  return { value: normalized };
}
