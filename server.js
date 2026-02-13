import { createAgentSession } from "@mariozechner/pi-coding-agent";
import { Telegraf } from 'telegraf'
import { message } from 'telegraf/filters'

const { session: pi } = await createAgentSession();

const bot = new Telegraf(process.env.BOT_TOKEN)

bot.on(message('text'), async (ctx) => {
    // Send the prompt and wait for completion
    await pi.prompt(ctx.text);
    
    // Get the last assistant message from the session
    const messages = pi.messages;
    const lastAssistantMessage = messages.filter(msg => msg.role === 'assistant').pop();
    
    if (lastAssistantMessage && lastAssistantMessage.content) {
        const responseText = lastAssistantMessage.content
            .filter(c => c.type === 'text')
            .map(c => c.text)
            .join('');
        
        if (responseText) {
            await ctx.reply(responseText);
        } else {
            await ctx.reply('No response generated');
        }
    } else {
        await ctx.reply('No response generated');
    }
})

bot.launch()

// Enable graceful stop
process.once('SIGINT', () => bot.stop('SIGINT'))
process.once('SIGTERM', () => bot.stop('SIGTERM'))