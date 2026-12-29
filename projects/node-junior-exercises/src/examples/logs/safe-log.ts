// #region safe
const error = Object.assign(new Error('duplicate key "uq_member_email"'), {
  detail: 'Key (email)=(an@example.com) already exists.',
});

const safe = ({ name, message }: Error) => ({ name, message });

console.log(JSON.stringify(error));
console.log(JSON.stringify(safe(error)));
// #endregion safe
