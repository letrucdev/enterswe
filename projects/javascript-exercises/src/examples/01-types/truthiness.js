console.log(Boolean(0), Boolean(''), Boolean(null), Boolean(undefined));
console.log(Boolean(NaN), Boolean('0'), Boolean([]), Boolean({}));

const note = '';
console.log(note || 'Không ghi chú');
