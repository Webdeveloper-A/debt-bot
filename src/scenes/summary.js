const { Scenes } = require('telegraf');
const { pool } = require('../db');

const summaryScene = new Scenes.WizardScene(
  'summary',

  async (ctx) => {
    const userId = ctx.from.id;

    try {
      const result = await pool.query(
        `SELECT
           COALESCE(SUM(CASE WHEN t.type = 'lend' THEN t.amount ELSE 0 END), 0) AS total_lend,
           COALESCE(SUM(CASE WHEN t.type = 'borrow' THEN t.amount ELSE 0 END), 0) AS total_borrow,
           COALESCE(SUM(CASE WHEN t.type = 'payback' THEN t.amount ELSE 0 END), 0) AS total_payback
         FROM transactions t
         JOIN contacts c ON t.contact_id = c.id
         WHERE c.user_id = (SELECT id FROM users WHERE telegram_id = $1)`,
        [userId]
      );

      const row = result.rows[0];
      const totalLend = parseInt(row.total_lend);
      const totalBorrow = parseInt(row.total_borrow);
      const totalPayback = parseInt(row.total_payback);

      const net = totalLend - totalPayback - totalBorrow;

      let message = 'Umumiy hisobot:\n\n';
      message += `Berilgan qarzlar: ${totalLend.toLocaleString()} so'm\n`;
      message += `Olingan qarzlar: ${totalBorrow.toLocaleString()} so'm\n`;
      message += `Qaytarilgan qarzlar: ${totalPayback.toLocaleString()} so'm\n\n`;

      if (net > 0) {
        message += `Sizga qarzdorlar: ${net.toLocaleString()} so'm \uD83D\uDD34`;
      } else if (net < 0) {
        message += `Siz qarzdorsiz: ${Math.abs(net).toLocaleString()} so'm \uD83D\uDFE1`;
      } else {
        message += 'Hisob-kitob barobar \u2705';
      }

      await ctx.reply(message);

    } catch (err) {
      console.error('summary xatosi:', err.message);
      await ctx.reply('Xato yuz berdi: ' + err.message);
    }

    return ctx.scene.leave();
  }
);

module.exports = summaryScene;