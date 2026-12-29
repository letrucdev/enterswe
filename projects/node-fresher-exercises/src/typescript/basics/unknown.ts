function describe(problem: unknown): string {
  if (problem instanceof Error) {
    return problem.message;
  }
  if (typeof problem === 'string') {
    return problem;
  }
  return 'lỗi không rõ';
}

console.log(describe(new Error('hết sữa')));
console.log(describe('hết đá'));
console.log(describe(42));
