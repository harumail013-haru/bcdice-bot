require('dotenv').config();
const { Client, GatewayIntentBits } = require('discord.js');
const { execFile } = require('child_process');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

client.once('ready', () => {
  console.log(`로그인됨: ${client.user.tag}`);
});

client.on('messageCreate', (message) => {
  if (message.author.bot) return;

  if (message.content.startsWith('!r ')) {
    const command = message.content.slice(3);

    const rubyCode = `
require 'bcdice'
require 'bcdice/loader'
cls = BCDice.dynamic_load('Cthulhu7th')
cmd = ARGV[0]
game = cls.new(cmd)
result = game.eval
puts result.text
`;

    execFile('ruby', ['-e', rubyCode, command], (err, stdout, stderr) => {
      if (err) {
        message.reply('에러 발생: ' + stderr.slice(0, 300));
        return;
      }

      let result = stdout;

      // 일본어 → 한국어 변환 (순서 중요)
      result = result
        .replace(/クリティカル/g, '대성공')
        .replace(/イクストリーム成功/g, '극단적 성공')
        .replace(/ハード成功/g, '어려운 성공')
        .replace(/スペシャル成功/g, '특수 성공')
        .replace(/レギュラー成功/g, '성공')
        .replace(/ファンブル/g, '펌블')
        .replace(/成功/g, '성공')
        .replace(/失敗/g, '실패')
        .replace(/ボーナス・ペナルティダイス/g, '보너스/패널티 주사위');

      message.reply(result || '결과 없음');
    });
  }
});

client.login(process.env.TOKEN);
