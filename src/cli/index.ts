#!/usr/bin/env node

import 'dotenv/config';
import { Command } from 'commander';
import { readmeCommand } from './commands/readme';
import { initCommand } from './commands/init';
import chalk from 'chalk';

const program = new Command();

program
  .name('resai-prism')
  .description('ResAI Prism — Refract your code into knowledge. AI-powered documentation generator.')
  .version('1.0.0');

// Add commands
program.addCommand(initCommand);
program.addCommand(readmeCommand);

// Handle unknown commands
program.on('command:*', () => {
  console.error(chalk.red(`Unknown command: ${program.args.join(' ')}`));
  console.log(chalk.yellow('Use --help to see available commands.'));
  process.exit(1);
});

program.parse();
