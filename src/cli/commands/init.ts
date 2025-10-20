import { Command } from 'commander';
import chalk from 'chalk';
import inquirer from 'inquirer';
import fs from 'fs-extra';
import path from 'path';

export const initCommand = new Command('init')
  .description('Initialize ResAI Prism configuration')
  .action(async () => {
    console.log(chalk.blue('🚀 Welcome to ResAI Prism!'));
    console.log(chalk.gray('Let\'s set up your configuration...\n'));

    try {
      // Ask for LLM provider
      const { provider } = await inquirer.prompt([
        {
          type: 'list',
          name: 'provider',
          message: 'Which LLM provider would you like to use?',
          choices: [
            { name: 'Google Gemini (Recommended - Free)', value: 'gemini' },
            { name: 'OpenAI (GPT-4)', value: 'openai' },
            { name: 'DeepSeek (Cost-effective)', value: 'deepseek' }
          ],
          default: 'gemini'
        }
      ]);

      // Ask for API key
      const { apiKey } = await inquirer.prompt([
        {
          type: 'password',
          name: 'apiKey',
          message: `Enter your ${provider.toUpperCase()} API key:`,
          validate: (input: string) => {
            if (!input.trim()) {
              return 'API key is required';
            }
            return true;
          }
        }
      ]);

      // Ask for model (optional)
      const { model } = await inquirer.prompt([
        {
          type: 'input',
          name: 'model',
          message: 'Model to use (press Enter for default):',
          default: getDefaultModel(provider)
        }
      ]);

      // Ask for output preferences
      const { readmeOutput } = await inquirer.prompt([
        {
          type: 'input',
          name: 'readmeOutput',
          message: 'Default README output file:',
          default: 'README.md'
        }
      ]);

      // Create config object
      const config = {
        llm: {
          provider,
          apiKey,
          model
        },
        output: {
          readme: readmeOutput
        },
        analysis: {
          maxFileSize: 100000,
          includeContent: true
        }
      };

      // Write config file
      const configPath = path.join(process.cwd(), '.resai-prism.json');
      await fs.writeJson(configPath, config, { spaces: 2 });

      console.log(chalk.green('\n✅ Configuration saved to .resai-prism.json'));
      console.log(chalk.blue('\n🎉 Setup complete! You can now use:'));
      console.log(chalk.yellow('  resai-prism readme'));
      console.log(chalk.yellow('  resai-prism readme --verbose'));
      console.log(chalk.yellow('  resai-prism readme --output custom-readme.md'));

    } catch (error) {
      console.error(chalk.red('❌ Setup failed:'), error);
      process.exit(1);
    }
  });

function getDefaultModel(provider: string): string {
  switch (provider) {
    case 'gemini':
      return 'gemini-2.0-flash';
    case 'openai':
      return 'gpt-4';
    case 'deepseek':
      return 'deepseek-chat';
    default:
      return 'gemini-2.0-flash';
  }
}
