
require('dotenv').config();

const {
  Client,
  GatewayIntentBits,
  AttachmentBuilder
} = require('discord.js');

const {
  createCanvas,
  loadImage
} = require('@napi-rs/canvas');

const fs = require('fs');
const path = require('path');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers
  ]
});

client.once('clientReady', () => {
  console.log('================================');
  console.log('SHADOW GUARDIANS ONLINE!');
  console.log('Waiting for new members...');
  console.log('================================');
});

client.on('guildMemberAdd', async (member) => {
  console.log('NEW MEMBER JOINED:', member.user.username);

  try {
    const backgroundPath = path.join(__dirname, 'welcome-bg.png');
    const backgroundBuffer = await fs.promises.readFile(backgroundPath);
    const bg = await loadImage(backgroundBuffer);

    const canvas = createCanvas(bg.width, bg.height);
    const ctx = canvas.getContext('2d');

    ctx.drawImage(bg, 0, 0);

    // Draw member name
    ctx.fillStyle = '#080808';
    ctx.fillRect(245, bg.height - 215, 440, 90);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 36px Arial';
    ctx.textAlign = 'center';

    ctx.fillText(
      member.user.username,
      465,
      bg.height - 160,
      420
    );

    const imageBuffer = await canvas.encode('png');

    const attachment = new AttachmentBuilder(
      imageBuffer,
      { name: 'welcome.png' }
    );

    const channelId = process.env.WELCOME_CHANNEL_ID;

    if (!channelId) {
      throw new Error('WELCOME_CHANNEL_ID is missing');
    }

    const channel = await client.channels.fetch(channelId);

    if (!channel || !channel.isTextBased() || !channel.send) {
      throw new Error('Welcome channel not found');
    }

    await channel.send({
      content: `Welcome ${member}! 🖤`,
      files: [attachment]
    });

    console.log('WELCOME MESSAGE SENT SUCCESSFULLY!');

  } catch (error) {
    console.error('WELCOME ERROR:', error);
  }
});

if (!process.env.DISCORD_TOKEN) {
  console.error('DISCORD_TOKEN is missing');
  process.exit(1);
}

client.login(process.env.DISCORD_TOKEN);
