const { Markup } = require('telegraf');
const { pool } = require('../db');

module.exports = async (ctx) => {
  const userId = ctx.from.id;
  const username = ctx.from.username || null;
  const firstName = ctx.from.first_name || 'Foydalanuvchi';

  try {
    await pool.query(
      `INSERT INTO users (telegram_id, username, first_name)
       VALUES ($1, $2, $3)
       ON CONFLICT (telegram_id) DO UPDATE
       SET username = $2, first_name = $3`,
      [userId, username, firstName]
    );

    await ctx.reply(
      'Salom, ' + firstName + '! Qarzlarni yozib borish botiga xush kelibsiz.\n\nNimani qilmoqchisiz?',
      Markup.inlineKeyboard([
        [
          Markup.button.callback('➕ Kontakt qoshish', 'add_contact'),
          Markup.button.callback('📋 Royxat', 'list'),
        ],
        [
          Markup.button.callback('💸 Qarz berish', 'lend'),
          Markup.button.callback('💰 Qarz olish', 'borrow'),
        ],
        [
          Markup.button.callback('✅ Qaytarish', 'paid'),
          Markup.button.callback('📊 Balans', 'summary'),
        ],
      ])
    );

  } catch (err) {
    console.error('start xatosi:', err.message);
    await ctx.reply('Xato yuz berdi: ' + err.message);
  }
};