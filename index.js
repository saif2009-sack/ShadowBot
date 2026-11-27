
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
    // Load welcome background
    const backgroundPath = path.join(__dirname, 'welcome-bg.png');
    const backgroundBuffer = await fs.promises.readFile(backgroundPath);
    const bg = await loadImage(backgroundBuffer);

    const canvas = createCanvas(bg.width, bg.height);
    const ctx = canvas.getContext('2d');

    ctx.drawImage(bg, 0, 0);

    // Load member avatar as PNG
    const avatarURL = member.user.displayAvatarURL({
      extension: 'png',
      forceStatic: true,
      size: 256
    });

    const avatar = await loadImage(avatarURL);

    // Draw circular avatar
    const x = 155;
    const y = bg.height - 170;
    const r = 65;

    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(avatar, x - r, y - r, r * 2, r * 2);
    ctx.restore();

    // Draw member name background
    ctx.fillStyle = '#080808';
    ctx.fillRect(245, bg.height - 215, 440, 90);

    // Draw member name
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 36px Arial';
    ctx.textAlign = 'center';

    ctx.fillText(
      member.user.username,
      465,
      bg.height - 160,
      420
    );

    // Create welcome image
    const imageBuffer = await canvas.encode('png');

    const attachment = new AttachmentBuilder(
      imageBuffer,
      { name: 'welcome.png' }
    );

    // Find welcome channel
    const channelId = process.env.WELCOME_CHANNEL_ID;

    if (!channelId) {
      throw new Error('WELCOME_CHANNEL_ID is missing');
    }

    const channel = await client.channels.fetch(channelId);

    if (!channel || !channel.isTextBased() || !channel.send) {
      throw new Error('Welcome channel not found or cannot send messages');
    }

    // Send welcome message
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
