// Check if "--debug" was included in the command
globalThis.is_debug = process.argv.includes("--debug");

if (globalThis.is_debug) {
    console.log(`\x1b[100m%s\x1b[0m`, `Debug mode is ON`);
}

// Facilitates web servers to communicate with browsers, without the need for Docker containerisation.
const express = require("express");
const app = express();

// Facilitates terminal input and output cleanly within both Docker and Node.js.
const readline = require("node:readline/promises");

// Facilitates standard stream input and output to terminal.
const {stdin: input, stdout: output} = require("node:process");

const {algorithm: small} = require("./algorithms/prime_small.js");
const {algorithm: basic} = require("./algorithms/prime_basic.js");
const {algorithm: quick} = require("./algorithms/prime_quick.js");
const {algorithm: sieve} = require("./algorithms/prime_sieve.js");


// Details of algorithm options available.
const algorithm_options = {
    small: {
        function: small,
        id: "small",
        label: "Small",
        description: "Default, most code-efficient algorithm.",
    },
    basic: {
        function: basic,
        id: "basic",
        label: "Basic",
        description: "Simplified prime number generation code.",
    },
    quick: {
        function: quick,
        id: "quick",
        label: "Quick",
        description: "Improved prime number generation code by solely checking for divisors up to each square root.",
    },
    sieve: {
        function: sieve,
        id: "sieve",
        label: "Sieve of Eratosthenes",
        description: "One of the most memory-intensive algorithms to find prime numbers. Useful for benchmarking.\n- Note:\n - In normal circumstances, this method uses a given N value for looking for primes less than this value.\n - However, for our purposes this uses N * N to maximise the upper limit to check for composites.\n - e.g. N = 5 gives a sieve limit of 25.",
    },
};

// Track the currently active algorithm (defaults to 'small').
let algorithm = algorithm_options.small.function;

let primes = algorithm(3);

// Returns a prime number multiplication grid when loading localhost:9000.
// TODO #1: Enable the ability to pass and update the num value based on user input.
//  Determine whether an API path param or a text box would be preferable. Maybe both?
app.get("/", function (req, res) {

    if (globalThis.is_debug) {
        for (let option of Object.values(algorithm_options)) {
            if (option.function === algorithm) {
                console.log(`\nUsing the "` + option.label + `" algorithm.\n`);
            }
        }
    }

    primes = algorithm(3);

    primes.unshift(1);

    let prime_table = primes_table(primes, 'web');
    let prime_table_log = prime_table.replaceAll(`</br>`, `\n`);

    console.log(prime_table_log);

    if (globalThis.is_debug) console.log(`\x1b[100m%s\x1b[0m`, `(Web page refreshed.)`);

    // Sends the requested prime number grid.
    return res.send(prime_table);
});

app.listen(3000, function () {
    if (globalThis.is_debug) console.log(`\x1b[100m%s\x1b[0m`, `Server listening on port 3000 (host port 9000)`);
});

/**
 * The full function to calculate and return a grid of multiplied prime numbers.
 *
 * @returns {string}
 */
function primes_table(primes_table, ui) {

    // Initialises the HTML output for the web browser.
    let prime_table = "";
    if (ui === 'console') process.stdout.write(`\n`);

    // Loops through the Y-axis of the multiplication table.
    // TODO #5: Determine if there is a refined system for this, as prime_y and prime_x may not be optimal.
    for (let prime_y of primes_table) {
        // Outputs a pipe at the start of the row.
        // TODO #6: Determine if there is a better system for creating a terminal table; something akin to markdown.
        if (ui === 'console') process.stdout.write(`| `);
        if (ui === 'web') prime_table += `| `;

        // Loops through the X-axis of the multiplication table in order to create the multiplication resultant values.
        for (let prime_x of primes_table) {
            // Multiplies the current X-axis by the current Y-axis.
            // TODO #7: A far better system may be to use the array.map() function, refactor with that in mind.
            let prime_result = prime_y * prime_x;

            // Forces the dummy value to be blank, with a space for simple padding.
            // TODO #8: See TODO #3.
            if (prime_result === 1) {
                prime_result = ' ';
            }
            // Outputs resultant value with padding so all values are on the same line.
            // TODO #9: Is there a better system for outputting to terminal with Node.js?
            // TODO #10: Is there a way to determine required padding for all values in a column?
            //  Perhaps use Math.max with array.map() in conjunction?
            if (ui === 'console') process.stdout.write(`${prime_result} | `);
            if (ui === 'web') prime_table += `${prime_result} | `;
        }
        // Once the X-axis loop completes, create a new line.
        if (ui === 'console') process.stdout.write(`\n`);
        if (ui === 'web') prime_table += "</br>";
    }
    return prime_table;
}

async function main() {
    const rl = readline.createInterface({input, output});

    // Handle Ctrl+C cleanly.
    rl.on('SIGINT', () => {
        rl.close();
        process.exit(0);
    });

    // State variable controls menu option states.
    let state = false;
    // Prompt string variable for overloading.
    let prompt = '';

    // Ensures the program continues to run until user exits.
    while (true) {
        prompt = `\x1b[93mHow many prime numbers would you like?\x1b[0m`;

        // Readline awaits user input.
        const answer = await rl.question(`\n` + prompt + `\n`);

        // Removes any white space from either side of user input to avoid typographical errors.
        const text = answer.trim();

        // Check if the provided number is a whole number greater than 0.
        if (parseInt(text) > 0) {
            try {
                // Forces text to be numeric.
                const n = Number(text);

                if (globalThis.is_debug) {
                    for (let option of Object.values(algorithm_options)) {
                        if (option.function === algorithm) {
                            console.log(`\nUsing the "` + option.label + `" algorithm.\n`);
                        }
                    }
                }

                primes = algorithm(n);

                // Adds a "1" dummy value to the start of the array, purely for table spacing.
                primes.unshift(1);

                // Displays the prime number table, specifically formatted for consoles.
                primes_table(primes, 'console');
            } catch (error) {
                console.log(`Invalid input:`, error.message);
            }
        } else {
            // Ensures the provided text is processed as lowercase for menu options.
            switch (text.toLowerCase()) {
                case 'debug':
                case 'dbug':
                    process.stdout.write(`\nDebug mode is: `);
                    if (globalThis.is_debug) {
                        process.stdout.write(`\x1b[92mON\x1b[0m\n`);
                        prompt = 'Would you like to debug mode to remain enabled?';
                    } else {
                        process.stdout.write(`\x1b[91mOFF\x1b[0m\n`);
                        prompt = 'Would you like to enable debug mode?';
                    }
                    state = true;
                    while (state) {
                        // Debug defaults to no.
                        const confirm = await rl.question(`\n\x1b[94m` + prompt + ` Y/(N)\x1b[0m\n`);
                        const confirm_text = confirm.trim();

                        switch (confirm_text.toLowerCase()) {
                            case 'n':
                            case '':
                                // Ensures a line between user answer and program response.
                                if (confirm_text !== '') process.stdout.write(`\n`);

                                process.stdout.write(`\x1b[92mDebug mode `);
                                if (globalThis.is_debug) {
                                    // Indicates debug is now inactive.
                                    process.stdout.write(`deactivated!`);
                                    globalThis.is_debug = !globalThis.is_debug;
                                } else {
                                    // Indicates debug is already inactive.
                                    process.stdout.write(`inactive.`);
                                }
                                process.stdout.write(`\x1b[0m\n`);
                                state = false;
                                continue;
                            case 'y':
                                process.stdout.write(`\n\x1b[92mDebug mode activ`);
                                if (!globalThis.is_debug) {
                                    // Indicates the debug mode has just now been activated.
                                    process.stdout.write(`ated!`);
                                    globalThis.is_debug = !globalThis.is_debug;
                                } else {
                                    process.stdout.write(`e.`);
                                }
                                state = false;
                                break;
                            default:
                                process.stdout.write(`\x1b[33mWarning: Invalid answer!`);
                        }
                        // Clears the font colour.
                        process.stdout.write(`\x1b[0m\n`);
                    }
                    break;
                case 'debug on':
                case 'dbug on':
                    process.stdout.write(`\n\x1b[92mDebug mode activ`);
                    if (!globalThis.is_debug) {
                        // Indicates the debug mode has just now been activated.
                        process.stdout.write(`ated!`);
                        globalThis.is_debug = !globalThis.is_debug;
                    } else {
                        process.stdout.write(`e.`);
                    }
                    process.stdout.write(`\x1b[0m\n`);
                    break;
                case 'debug off':
                case 'dbug off':
                    process.stdout.write(`\n\x1b[92mDebug mode `);
                    if (globalThis.is_debug) {
                        // Indicates debug is now inactive.
                        process.stdout.write(`deactivated!`);
                        globalThis.is_debug = !globalThis.is_debug;
                        ;
                    } else {
                        // Indicates debug is already inactive.
                        process.stdout.write(`inactive.`);
                    }
                    process.stdout.write(`\x1b[0m\n`);
                    break;
                case 'help':
                case 'hlp':
                    // Help tooltip.
                    process.stdout.write(`\n\x1b[94m`);
                    process.stdout.write(`help, hlp:`);
                    process.stdout.write(`\x1b[0m`);
                    process.stdout.write(`\n`);
                    process.stdout.write(`- You are here!`);

                    // Prime number algorithm tooltip.
                    process.stdout.write(`\n\x1b[94m`);
                    process.stdout.write(`algorithm, algo:`);
                    process.stdout.write(`\x1b[0m`);
                    process.stdout.write(`\n`);
                    process.stdout.write(`- Displays a list of prime-generating algorithms to choose from.`);
                    process.stdout.write(`\n`);
                    process.stdout.write(`\x1b[96m`);
                    process.stdout.write(`- Tip: Differences are more apparent with debug mode on!`);

                    // Clear screen tooltip.
                    process.stdout.write(`\n\x1b[94m`);
                    process.stdout.write(`clear, cls:`);
                    process.stdout.write(`\x1b[0m`);
                    process.stdout.write(`\n`);
                    process.stdout.write(`- Clears the terminal window.`);
                    process.stdout.write(`\n`);
                    process.stdout.write(`\x1b[96m`);
                    process.stdout.write(`- Tip: History is retained, scroll up!`);

                    // Debug mode screen tooltip.
                    process.stdout.write(`\n\x1b[94m`);
                    process.stdout.write(`debug, dbug:`);
                    process.stdout.write(`\x1b[0m`);
                    process.stdout.write(`\n`);
                    process.stdout.write(`- Asks if you would like to enable debug mode.`);
                    process.stdout.write(`\n`);
                    process.stdout.write(`\x1b[96m`);
                    process.stdout.write(`- Tip: use 'debug on'/'debug off' or 'dbug on'/'dbug off' to force.`);

                    // Exit program tooltip.
                    process.stdout.write(`\n\x1b[94m`);
                    process.stdout.write(`exit, bye:`);
                    process.stdout.write(`\x1b[0m`);
                    process.stdout.write(`\n`);
                    process.stdout.write(`- Asks if you would like to exit the program.`);
                    process.stdout.write(`\n`);
                    process.stdout.write(`\x1b[96m`);
                    process.stdout.write(`- Tip: use 'exit y' or 'bye y' to force.`);

                    // Ends menu formatting cleanly.
                    process.stdout.write(`\x1b[0m`);
                    process.stdout.write(`\n`);
                    continue;
                case 'algorithm':
                case 'algo':
                    // Algorithm defaults to 'small'.
                    let active_algo_id = '';
                    let active_algo_label = '';
                    for (let option of Object.values(algorithm_options)) {
                        // Help tooltip.
                        process.stdout.write(`\n\x1b[94m`);
                        process.stdout.write(option.label);
                        process.stdout.write(`\x1b[0m`);
                        if (option.function === algorithm) {
                            process.stdout.write(`\x1b[32m`);
                            process.stdout.write(` (Active)`);
                            process.stdout.write(`\x1b[0m`);
                            active_algo = option.id;
                            active_algo_label = option.label;
                        }
                        process.stdout.write(`\n`);
                        process.stdout.write(`(use '` + option.id + `')`);
                        process.stdout.write(`\n`);
                        process.stdout.write(`- ` + option.description);
                        process.stdout.write(`\n`);
                    }

                    prompt = `Which prime number generation algorithm which you like to use? (` + active_algo + `)`;
                    state = 1;
                    while (state === 1) {
                        const confirm = await rl.question(`\n\x1b[93m` + prompt + `\x1b[0m\n`);
                        const confirm_text = confirm.trim();

                        if (algorithm_options[confirm_text]) {
                            process.stdout.write(`\n\x1b[32m` + algorithm_options[confirm_text].label + `\x1b[0m has been activated!\n`);
                            algorithm = algorithm_options[confirm_text].function;
                            break;
                        } else if (confirm_text === '') {
                            process.stdout.write(`\x1b[32m` + active_algo_label + `\x1b[0m remains active!\n`);
                            break;
                        } else {
                            process.stdout.write(`\n\x1b[91mInvalid option!\x1b[0m\n`);
                        }
                    }
                    break;
                case 'cls':
                case 'clear':
                    console.clear();
                    continue;
                case 'exit':
                case 'bye':
                    prompt = 'Are you sure you would like to exit?';
                    state = 1;
                    while (state === 1) {
                        // Exit defaults to yes.
                        const confirm = await rl.question(`\n\x1b[91m` + prompt + `(Y)/N\x1b[0m\n`);
                        const confirm_text = confirm.trim();
                        switch (confirm_text.toUpperCase()) {
                            case 'N':
                                process.stdout.write(`\n\x1b[92mGood choice! :)\x1b[0m\n`);
                                state = 0;
                                continue;
                            case 'Y':
                            case '':
                                if (text !== '') process.stdout.write(`\n`);
                                process.stdout.write(`Goodbye!\n`);
                                rl.close();
                                process.exit(0);
                                break;
                            default:
                                process.stdout.write(`\x1b[33mWarning: Invalid answer!\x1b[0m\n`);
                        }
                    }
                    break;
                case 'exit y':
                case 'bye y':
                    process.stdout.write(`Goodbye!\n`);
                    rl.close();
                    process.exit(0);
                    break;
                case '':
                    console.log(`\x1b[33m%s\x1b[0m`, `Warning: Please input a value.`);
                    break;
                default:
                    console.log(`\x1b[33m%s\x1b[0m`, `\nWarning: Please input an integer greater than 0.`);
            }
        }
    }
}

process.stdout.write(`\n\x1b[94mWelcome to the Prime Number Times Table generator!\x1b[0m`);
process.stdout.write(`\n\x1b[92m(Use 'help' for more information).\x1b[0m\n`);

main();