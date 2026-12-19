// NPM Modules
const Sequencer = require('@jest/test-sequencer').default;

/** The first-run setup spec. */
const isSetupSpec = (test) => test.path.endsWith('setup.integration-spec.ts');

/** Runs the first-run setup spec before the others. The portal asks the API whether an admin exists as it starts, and
 * remembers once it has seen one. The run starts on an empty database, so the portal has seen none until a spec
 * creates an admin. That spec needs the portal to send every page to setup, so it has to run before any other spec
 * creates one. The other specs work the same whether or not the portal has seen an admin. */
class SetupFirstSequencer extends Sequencer {
    async sort(tests) {
        const sorted = await super.sort(tests);

        return [...sorted.filter(isSetupSpec), ...sorted.filter((test) => !isSetupSpec(test))];
    }
}

module.exports = SetupFirstSequencer;
