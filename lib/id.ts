import { v4 as uuidv4 } from 'uuid';

/** RFC 4122 UUID generated with the uuid package. */
export function newId(): string {
  return uuidv4();
}
