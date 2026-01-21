#!/usr/bin/env node

import { program } from 'commander';

const PACKAGE_VERSION = '0.1.0';

program
  .name('schema')
  .description('Generate domain-specific methodology implementations for Claude Code')
  .version(PACKAGE_VERSION);

program
  .command('interview [domain]')
  .description('Start conversational interview to extract domain understanding')
  .action((domain: string | undefined) => {
    console.log('Interview system coming soon');
    if (domain) {
      console.log(`Domain: ${domain}`);
    }
  });

program.parse(process.argv);
