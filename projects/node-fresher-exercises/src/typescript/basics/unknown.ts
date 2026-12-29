function describe(problem: unknown): string {
  if (problem instanceof Error) {
    return problem.message;
  }
  if (typeof problem === 'string') {
    return problem;
  }
  return 'unknown error';
}

console.log(describe(new Error('out of milk')));
console.log(describe('out of ice'));
console.log(describe(42));
