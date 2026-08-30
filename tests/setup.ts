Object.assign(globalThis, {
  error(message: string): never {
    throw new Error(message);
  },
});
