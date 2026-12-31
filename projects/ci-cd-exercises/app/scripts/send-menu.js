// Sends the menu to the kitchen screen. The kitchen of this example only prints what it would do.
const token = process.env.KITCHEN_TOKEN;
if (!token) {
  console.error('KITCHEN_TOKEN is missing');
  process.exit(1);
}
console.log(`Menu sent to ${process.env.KITCHEN_URL ?? 'http://localhost'} with a token of ${token.length} characters`);
