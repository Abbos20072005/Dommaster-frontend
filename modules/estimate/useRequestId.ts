import { AxiosError } from 'axios';
import React from 'react';

/**
 * A new `request_id` for every press; the same one when a press is repeated after a network
 * error, so the server does not count it twice.
 */
export const useRequestId = () => {
  const ids = React.useRef(new Map<string, string>());

  return async <T>(key: unknown, send: (requestId: string) => Promise<T>) => {
    const name = JSON.stringify(key);
    const id = ids.current.get(name) ?? crypto.randomUUID();
    ids.current.set(name, id);
    try {
      const result = await send(id);
      ids.current.delete(name);
      return result;
    } catch (error) {
      // the server answered: the next press is a new one
      if (error instanceof AxiosError && error.response) ids.current.delete(name);
      throw error;
    }
  };
};
