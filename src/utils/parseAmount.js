/**
 * O'zbekcha va raqamli summalarni parse qiladi
 * @param {string} input - foydalanuvchi kiritgan matn
 * @returns {number|null}
 */
function parseAmount(input) {
  if (!input || typeof input !== 'string') return null;

  let text = input
    .toLowerCase()
    .replace(/[, ]+/g, ' ')
    .replace(/so['’]?m/gi, '')
    .replace(/ming/gi, '000')
    .replace(/mln|million/gi, '000000')
    .replace(/mlrd/gi, '000000000')
    .trim();

  const simpleNumber = text.replace(/\s+/g, '').replace(/[^0-9.]/g, '');
  if (/^\d+(\.\d+)?$/.test(simpleNumber)) {
    return Math.round(parseFloat(simpleNumber));
  }

  const numberWords = {
    'bir': 1, 'ikki': 2, 'uch': 3, 'tort': 4, 'besh': 5,
    'olti': 6, 'yetti': 7, 'sakkiz': 8, 'toqqiz': 9,
    'o\'n': 10, 'yigirma': 20, 'ottiz': 30, 'qirq': 40,
    'ellik': 50, 'oltmish': 60, 'yetmish': 70, 'sakson': 80,
    'toqson': 90, 'yuz': 100, 'ming': 1000
  };

  let words = text.split(/\s+/);
  let total = 0;
  let current = 0;

  for (let word of words) {
    if (numberWords[word]) {
      current += numberWords[word];
    } else if (word === 'ming') {
      total += current * 1000;
      current = 0;
    } else if (/^\d+$/.test(word)) {
      current += parseInt(word, 10);
    }
  }

  total += current;

  return total > 0 ? total : null;
}

// Test
if (require.main === module) {
  const tests = [
    "150000",
    "150 000",
    "150ming",
    "150 ming so'm",
    "1.5 mln",
    "bir yuz ellik ming",
    "75000 so'm",
    "abc",
    "nol",
    "2 million"
  ];

  tests.forEach(t => {
    console.log(`${t.padEnd(20)} → ${parseAmount(t)}`);
  });
}

module.exports = { parseAmount };