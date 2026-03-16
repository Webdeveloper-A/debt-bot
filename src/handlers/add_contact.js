const { Scenes } = require('telegraf');
const { pool } = require('../db');

const addContactScene = new Scenes.WizardScene(
  'add_contact',

  // 1-qadam: ismni so'rash
  async (ctx) => {
    await ctx.reply('Kontakt ismini kiriting:');
    return ctx.wizard.next();
  },

  // 2-qadam: ismni qabul qilish va saqlash
  async (ctx) => {
    const contactName = ctx.message?.text?.trim();

    if (!contactName) {
      await ctx.reply('Iltimos, matn kiriting.');
      return; // shu qadamda qoladi
    }

    const userId = ctx.from.id;
    const username = ctx.from.username || null;
    const firstName = ctx.from.first_name || 'Foydalanuvchi';

    try {
      // User mavjudligini tekshirish
      await pool.query(
        `INSERT INTO users (telegram_id, username, first_name)
         VALUES ($1, $2, $3)
         ON CONFLICT (telegram_id) DO UPDATE
         SET username = $2, first_name = $3`,
        [userId, username, firstName]
      );

      const result = await pool.query(
        `INSERT INTO contacts (user_id, name)
         VALUES ((SELECT id FROM users WHERE telegram_id = $1), $2)
         ON CONFLICT (user_id, LOWER(name)) DO NOTHING
         RETURNING id`,
        [userId, contactName]
      );

      if (result.rowCount === 0) {
        await ctx.reply(`"${contactName}" ismli kontakt allaqachon mavjud.`);
      } else {
        await ctx.reply(`Kontakt qo'shildi: ${contactName} ✅`);
      }

    } catch (err) {
      console.error('add_contact scene xatosi:', err.message);
      await ctx.reply('Xato yuz berdi: ' + err.message);
    }

    return ctx.scene.leave();
  }
);

module.exports = addContactScene;