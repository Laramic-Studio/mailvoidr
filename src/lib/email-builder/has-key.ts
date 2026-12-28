/** True for a key the object itself has. `in` would also accept inherited ones, such as "constructor". */
export const hasKey = (object: object, key: unknown): boolean => typeof key === 'string' && Object.prototype.hasOwnProperty.call(object, key);
