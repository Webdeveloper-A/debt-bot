const { Scenes } = require('telegraf');
const { pool } = require('../db');
const { parseAmount } = require('../utils/parseAmount');

const paidScene = new Scenes.WizardScene(
  'paid',

  async (ctx) => {
    await ctx.reply('Kimdan qarzni qaytardingiz? (kontakt ismini kiriting)');
    return ctx.wizard.next();
  },

  async (ctx) => {
    const name = ctx.message?.text?.trim();
    if (!name) {
      await ctx.reply('Ism kiriting:');
      return;
    }
    ctx.wizard.state.contactName = name;
    await ctx.reply("Qancha so'm qaytardingiz?\nMisol: 150 ming, 200000, 1.5 mln");
    return ctx.wizard.next();
  },

  async (ctx) => {
    const amountStr = ctx.message?.text?.trim();
    const amount = parseAmount(amountStr);

    if (!amount || amount <= 0) {
      await ctx.reply("Summani to'g'ri kiriting.\nMisol: 150 ming, 200000");
      return;
    }

    const contactName = ctx.wizard.state.contactName;
    const userId = ctx.from.id;

    try {
      const contactRes = await pool.query(
        `SELECT id FROM contacts
         WHERE user_id = (SELECT id FROM users WHERE telegram_id = $1)
         AND LOWER(name) = LOWER($2)`,
        [userId, contactName]
      );

      if (contactRes.rowCount === 0) {
        await ctx.reply(
          '"' + contactName + '" ismli kontakt topilmadi.\n' +
          "Avval /add_contact bilan qo'shing."
        );
        return ctx.scene.leave();
      }

      const contactId = contactRes.rows[0].id;

      await pool.query(
        `INSERT INTO transactions (contact_id, amount, type)
         VALUES ($1, $2, 'payback')`,
        [contactId, amount]
      );

      await ctx.reply(
        contactName + 'ga ' + amount.toLocaleString() + " so'm qaytardingiz \u2705"
      );

    } catch (err) {
      console.error('paid scene xatosi:', err.message);
      await ctx.reply('Xato yuz berdi: ' + err.message);
    }

    return ctx.scene.leave();
  }
);

module.exports = paidScene;