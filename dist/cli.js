#!/usr/bin/env node
import { program } from 'commander';
import { runInterview } from './interview/index.js';
import { saveDomainModel, domainModelExists } from './utils/fs.js';
import { GenerationOrchestrator } from './generation/orchestrator.js';
import { install, formatInstallResult } from './commands/install.js';
const PACKAGE_VERSION = '0.1.0';
program
    .name('schema')
    .description('Generate domain-specific methodology implementations for Claude Code')
    .version(PACKAGE_VERSION);
program
    .command('interview [domain]')
    .description('Start conversational interview to extract domain understanding')
    .option('-r, --resume', 'Resume an existing interview (coming soon)', false)
    .action(async (domain, options) => {
    // Check for resume flag
    if (options.resume) {
        console.log('Resume functionality is coming soon in a future update.');
        console.log('For now, a new interview will be started.\n');
    }
    try {
        // Get the current working directory
        const projectDir = process.cwd();
        // Run the interview
        const domainModel = await runInterview(projectDir, domain);
        // Check if model already exists
        const existingModel = await domainModelExists(domainModel.meta.domainName, projectDir);
        if (existingModel) {
            console.log(`\n⚠️  Domain model for "${domainModel.meta.domainName}" already exists.`);
            console.log('   Run with --overwrite flag to replace it, or delete the existing model first.');
            console.log(`   Existing model: .planning/domains/${domainModel.meta.domainName}/model.md`);
            process.exit(1);
        }
        // Save the domain model
        const savedPath = await saveDomainModel(domainModel, projectDir);
        console.log('\n' + '='.repeat(60));
        console.log('✓ Domain model saved successfully!');
        console.log('='.repeat(60));
        console.log(`\n  Domain: ${domainModel.meta.domainName}`);
        console.log(`  File:   ${savedPath}`);
        console.log(`\n  You can now use this model for further processing.`);
        console.log('  Run "schema help" to see available commands.\n');
    }
    catch (error) {
        if (error instanceof Error) {
            console.error('\n❌ Error: ' + error.message);
            // Provide helpful suggestions for common errors
            if (error.message.includes('ANTHROPIC_API_KEY')) {
                console.error('\n💡 Suggestion: Set the ANTHROPIC_API_KEY environment variable:');
                console.error('   export ANTHROPIC_API_KEY=your_key_here');
                console.error('\n   Or create a .env file with your API key.');
            }
            else if (error.message.includes('EACCES') || error.message.includes('permission')) {
                console.error('\n💡 Suggestion: Check file permissions for the .planning directory.');
            }
            else if (error.message.includes('ENOENT')) {
                console.error('\n💡 Suggestion: Make sure you\'re in a valid project directory.');
            }
        }
        else {
            console.error('\n❌ An unknown error occurred during the interview.');
        }
        process.exit(1);
    }
});
program
    .command('generate <domain>')
    .description('Generate methodology files from domain model')
    .option('-d, --dry-run', 'Validate without writing files', false)
    .option('--use-content', 'Enable LLM-generated domain-specific content', false)
    .action(async (domain, options) => {
    try {
        const projectDir = process.cwd();
        const orchestrator = new GenerationOrchestrator(projectDir, {
            useContent: options.useContent,
            onContentProgress: (msg) => console.log(`  ${msg}`),
        });
        const result = await orchestrator.generate(domain, options.dryRun);
        // Handle validation errors
        if (result.errors.length > 0) {
            console.error('\n' + '='.repeat(60));
            console.error('❌ Generation completed with errors');
            console.error('='.repeat(60));
            console.error(orchestrator.formatErrors(result.errors));
            process.exit(1);
        }
        // Handle success
        if (options.dryRun) {
            console.log(orchestrator.formatDryRunPreview(result, domain));
        }
        else {
            console.log(orchestrator.formatSummary(result, domain));
        }
    }
    catch (error) {
        if (error instanceof Error) {
            console.error('\n❌ Error: ' + error.message);
            // Provide helpful suggestions for common errors
            if (error.message.includes('Domain model not found')) {
                console.error('\n💡 Suggestion: Run "schema interview ' + domain + '" to create a domain model first.');
            }
            else if (error.message.includes('ANTHROPIC_API_KEY')) {
                console.error('\n💡 Suggestion: Set the ANTHROPIC_API_KEY environment variable:');
                console.error('   export ANTHROPIC_API_KEY=your_key_here');
            }
            else if (error.message.includes('EACCES') || error.message.includes('permission')) {
                console.error('\n💡 Suggestion: Check file permissions for the .planning directory.');
            }
            else if (error.message.includes('Failed to parse')) {
                console.error('\n💡 Suggestion: The domain model file may be corrupted. Try re-running the interview.');
            }
        }
        else {
            console.error('\n❌ An unknown error occurred during generation.');
        }
        process.exit(1);
    }
});
program
    .command('install <domain>')
    .description('Install generated methodology to Claude Code skills directory')
    .option('-d, --dry-run', 'Preview changes without writing files', false)
    .option('-f, --force', 'Overwrite existing files without prompting', false)
    .option('-t, --target <path>', 'Custom target directory for installation')
    .option('--use-content', 'Enable LLM-generated domain-specific content', false)
    .action(async (domain, options) => {
    try {
        const projectDir = process.cwd();
        // Map CLI options to command options
        const commandOptions = {
            dryRun: options.dryRun,
            force: options.force,
            target: options.target,
            useContent: options.useContent,
        };
        const result = await install(domain, commandOptions, projectDir);
        // Display the result
        console.log(formatInstallResult(result, domain));
        // Exit with appropriate code
        if (!result.success) {
            process.exit(1);
        }
    }
    catch (error) {
        if (error instanceof Error) {
            console.error('\n❌ Error: ' + error.message);
            // Provide helpful suggestions for common errors
            if (error.message.includes('Domain model not found')) {
                console.error('\n💡 Suggestion: Run "schema interview ' + domain + '" to create a domain model first.');
            }
            else if (error.message.includes('ANTHROPIC_API_KEY')) {
                console.error('\n💡 Suggestion: Set the ANTHROPIC_API_KEY environment variable:');
                console.error('   export ANTHROPIC_API_KEY=your_key_here');
            }
            else if (error.message.includes('EACCES') || error.message.includes('permission')) {
                console.error('\n💡 Suggestion: Check file permissions for the Claude Code skills directory.');
                console.error('   Try running with sudo or install to a local directory with --target.');
            }
            else if (error.message.includes('collision')) {
                console.error('\n💡 Suggestion: Run "schema install ' + domain + ' --dry-run" to see what would change.');
                console.error('   Use --force to overwrite existing files.');
            }
        }
        else {
            console.error('\n❌ An unknown error occurred during installation.');
        }
        process.exit(1);
    }
});
program.parse(process.argv);
//# sourceMappingURL=cli.js.map