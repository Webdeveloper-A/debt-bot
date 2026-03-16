const { Scenes } = require('telegraf');
const { pool } = require('../db');

const listScene = new Scenes.WizardScene(
  'list',

  async (ctx) => {
    const userId = ctx.from.id;

    try {
      const result = await pool.query(
        `SELECT
           c.name,
           COALESCE(SUM(CASE WHEN t.type = 'lend' THEN t.amount ELSE 0 END), 0) AS lend_total,
           COALESCE(SUM(CASE WHEN t.type = 'borrow' THEN t.amount ELSE 0 END), 0) AS borrow_total,
           COALESCE(SUM(CASE WHEN t.type = 'payback' THEN t.amount ELSE 0 END), 0) AS payback_total
         FROM contacts c
         LEFT JOIN transactions t ON t.contact_id = c.id
         WHERE c.user_id = (SELECT id FROM users WHERE telegram_id = $1)
         GROUP BY c.name
         ORDER BY c.name`,
        [userId]
      );

      if (result.rowCount === 0) {
        await ctx.reply('Hozircha hech qanday kontakt yoq. /add_contact bilan qoshing.');
        return ctx.scene.leave();
      }

      let message = 'Kontaktlar royxati:\n\n';

      for (const row of result.rows) {
        const lend = parseInt(row.lend_total);
        const borrow = parseInt(row.borrow_total);
        const payback = parseInt(row.payback_total);

        // sof balans: berilgan - qaytarilgan - olingan
        const net = lend - payback - borrow;

        let status = '';
        if (net > 0) {
          status = row.name + ' sizga ' + net.toLocaleString() + " so'm qarzdor \uD83D\uDD34";
        } else if (net < 0) {
          status = 'Siz ' + row.name + 'ga ' + Math.abs(net).toLocaleString() + " so'm qarzdorsiz \uD83D\uDFE1";
        } else {
          status = row.name + ' — hisob-kitob barobar \u2705';
        }

        message += status + '\n';
      }

      await ctx.reply(message);

    } catch (err) {
      console.error('list xatosi:', err.message);
      await ctx.reply('Xato yuz berdi: ' + err.message);
    }

    return ctx.scene.leave();
  }
);

module.exports = listScene;