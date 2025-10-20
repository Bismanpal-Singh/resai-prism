import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import { generateReadme } from '../../generators/readme';
import { loadConfig, getAPIKey, getModel } from '../../utils/config';

export const readmeCommand = new Command('readme')
  .description('Generate a README file for your project')
  .option('-o, --output <file>', 'Output file path', 'README.md')
  .option('-t, --template <template>', 'Template to use for generation', 'default')
  .option('-p, --provider <provider>', 'LLM provider to use (openai, gemini, deepseek)', 'gemini')
  .option('--api-key <key>', 'API key (or set GEMINI_API_KEY, DEEPSEEK_API_KEY, or OPENAI_API_KEY env var)')
  .option('--model <model>', 'Model to use (provider-specific)', 'gemini-2.0-flash')
  .option('--verbose', 'Enable verbose logging')
  .action(async (options) => {
    const spinner = ora('Analyzing project structure...').start();
    
    try {
      // Load configuration
      const config = await loadConfig(process.cwd());
      
      // Get provider from options or config
      const provider = options.provider || config.llm?.provider || 'gemini';
      
      // Get API key with priority: CLI > Config > Environment
      let apiKey = options.apiKey || config.llm?.apiKey;
      if (!apiKey) {
        apiKey = await getAPIKey(provider, config);
      }
      
      if (!apiKey) {
        const envVar = provider === 'gemini' ? 'GEMINI_API_KEY' : 
                      provider === 'deepseek' ? 'DEEPSEEK_API_KEY' : 'OPENAI_API_KEY';
        spinner.fail(chalk.red(`${provider} API key is required. Use --api-key, config file, or set ${envVar} environment variable.`));
        process.exit(1);
      }

      // Get model with priority: CLI > Config > Default
      let model = options.model || config.llm?.model;
      if (!model) {
        model = await getModel(provider, config);
      }

      // Get output path with priority: CLI > Config > Default
      let outputPath = options.output;
      if (outputPath === 'README.md' && config.output?.readme) {
        // If using default CLI value, use config file setting instead
        outputPath = config.output.readme;
      }

      spinner.text = 'Generating README...';
      
      const result = await generateReadme({
        outputPath,
        template: options.template,
        provider: options.provider,
        apiKey,
        model,
        verbose: options.verbose
      });

      spinner.succeed(chalk.green(`README generated successfully at ${result.outputPath}`));
      
      if (options.verbose) {
        console.log(chalk.blue('\nGenerated content:'));
        console.log(chalk.gray('─'.repeat(50)));
        console.log(result.content);
      }
      
    } catch (error) {
      spinner.fail(chalk.red(`Error generating README: ${error instanceof Error ? error.message : 'Unknown error'}`));
      if (options.verbose && error instanceof Error) {
        console.error(chalk.red(error.stack));
      }
      process.exit(1);
    }
  });
