const { Telegraf, Scenes, session } = require('telegraf');
const { BOT_TOKEN } = require('./config');
const { initDb } = require('./db');

const startHandler = require('./handlers/start');
const addContactScene = require('./handlers/add_contact');
const lendScene = require('./scenes/lend');
const borrowScene = require('./scenes/borrow');
const listScene = require('./scenes/list');
const paidScene = require('./scenes/paid');
const summaryScene = require('./scenes/summary');

const bot = new Telegraf(BOT_TOKEN);

// Stage (barcha scene'lar shu yerda ro'yxatdan o'tadi)
const stage = new Scenes.Stage([addContactScene, lendScene, borrowScene, listScene, paidScene, summaryScene]);

bot.use(session());
bot.use(stage.middleware());

// Buyruqlar
bot.command('start', startHandler);
bot.command('add_contact', (ctx) => ctx.scene.enter('add_contact'));
bot.command('lend', (ctx) => ctx.scene.enter('lend'));
bot.command('borrow', (ctx) => ctx.scene.enter('borrow'));
bot.command('list', (ctx) => ctx.scene.enter('list'));

// Inline tugmalar
bot.action('add_contact', (ctx) => {
  ctx.answerCbQuery();
  ctx.scene.enter('add_contact');
});
bot.action('lend', (ctx) => {
  ctx.answerCbQuery();
  ctx.scene.enter('lend');
});
bot.action('borrow', (ctx) => {
  ctx.answerCbQuery();
  ctx.scene.enter('borrow');
});
bot.action('list', (ctx) => {
  ctx.answerCbQuery();
  ctx.scene.enter('list');
});
bot.action('paid', (ctx) => {
  ctx.answerCbQuery();
  ctx.scene.enter('paid');
});
bot.action('summary', (ctx) => {
  ctx.answerCbQuery();
  ctx.scene.enter('summary');
});

async function main() {
  await initDb();
  try {
    await bot.launch();
    console.log('Bot ishga tushdi → @webdevhelper_bot');
  } catch (err) {
    console.error('Bot ishga tushishda xato:', err.message);
    process.exit(1);
  }
}

main();

process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));