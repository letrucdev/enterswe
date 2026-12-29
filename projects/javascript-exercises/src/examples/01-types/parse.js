console.log(Number('25000'), Number('abc'), Number(''), Number(null));
console.log(Number.isSafeInteger(25000), Number.isSafeInteger(25000.5), Number.isSafeInteger(NaN));
