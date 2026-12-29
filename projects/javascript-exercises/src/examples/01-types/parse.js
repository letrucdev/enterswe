console.log(Number('25000'), Number('abc'), Number(''), Number(null));
console.log(Number('   '), '   '.trim() === '', String(25000));
console.log(Number.isInteger(1.5), Number.isSafeInteger(25000), Number.isSafeInteger(NaN));
