/**
 * CLI Entry Point - Backward Compatibility
 *
 * Re-exports from ./cli/index.js for backward compatibility.
 * The actual CLI implementation is now organized under src/cli/index.ts
 * with workflow-based command groups.
 */
export { program } from './cli/index.js';
// Also run the program if this is the main module
import { program } from './cli/index.js';
if (import.meta.url === `file://${process.argv[1]}` || process.argv[1].endsWith('/schema')) {
    program.parseAsync(process.argv).catch((error) => {
        console.error('Error:', error.message);
        process.exit(1);
    });
}
//# sourceMappingURL=cli.js.map