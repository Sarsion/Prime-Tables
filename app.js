// Check if "--debug" was included in the command
globalThis.is_debug = process.argv.includes("--debug");

// Check if "--debug" was included in the command
globalThis.time_taken = 0;

// Sets a global maximum limit for N, for performance reasons in web.
globalThis.max_limit = 425000;

// Alerts that debug mode is activated at launch.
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

// Includes the available prime number generation algorithms.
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
        description: "Default, most code-efficient algorithm, inspired by Justin Fernald's \"Insanely Small Prime Number Generator in JavaScript\", which aims to write the least amount of code required to generate an array of prime numbers.",
        links: ["https://github.com/justinfernald/Insanely-Small-Prime-Number-Generator-In-JavaScript"],
    },
    basic: {
        function: basic,
        id: "basic",
        label: "Basic",
        description: "Simplified prime number generation code, stepping through each number to determine whether it is a prime by checking the current value has no divisors smaller than it.",
        links: ["https://www.tutorialspoint.com/article/how-to-generate-prime-numbers-in-javascript"],
    },
    quick: {
        function: quick,
        id: "quick",
        label: "Quick",
        description: "Improved prime number generation code by solely checking for divisors up to each square root of the number being assessed.",
        links: ["https://www.tutorialspoint.com/article/how-to-generate-prime-numbers-in-javascript"],
    },
    sieve: {
        function: sieve,
        id: "sieve",
        label: "Sieve of Eratosthenes",
        description: "One of the most ancient algorithms to find prime numbers. Useful for benchmarking.\n\nNote:\n - In normal circumstances, this method would use the N value to look for primes less than this value.\n - However, for our purposes this N is used as part of the Prime Number Theorem upper bound calculation, in order to calculate a reasonable sieve limit number above the desired Nth prime.\n - e.g. N = 1000 gives a sieve limit of 8841, with the 1000th prime being 7919.",
        links: ["https://www.tutorialspoint.com/article/how-to-generate-prime-numbers-in-javascript", "https://stackoverflow.com/questions/58331674/how-to-set-upper-bound-in-array-size-in-nth-prime-using-eratoshenes-sieve"],
    },
};

// Track the currently active algorithm (defaults to 'small').
let algorithm = algorithm_options.small.function;

let primes = algorithm(3);

// Returns a prime number multiplication grid when loading localhost:3000.
app.get("/", function (req, res) {

    // Starts performance timestamp.
    let start = performance.now();

    // Reads the N parameter in the path.
    const pn = parseInt(req.query.n);
    // Sets N if the parameter is equal to or greater than 1.
    // Falls back to default of 3 if no N value is provided.
    let n = Number.isInteger(pn) && pn >= 1 ? pn : 3;

    if (n > globalThis.max_limit) {
        n = globalThis.max_limit;
    }

    // Reads the algorithm parameter in the path, converting to lowercase if need-be.
    // Defaults to "small" if none provided.
    const pa = (req.query.a || "small").toLowerCase();
    // Sets the algorithm to match the id of the algorithms, falling back to "small" using a conditional ternary operator.
    const a = algorithm_options[pa] ? pa : "small";
    // Sets the active algorithm to the currently selected option.
    algorithm = algorithm_options[a].function;

    // Sets the algorithm label.
    const algo_selected_label = algorithm_options[a].label;
    // Sets the algorithm description.
    const algo_selected_description = algorithm_options[a].description.replaceAll('\n', '</br>');
    // Sets the algorithm URL to provide credit for inspiration.
    const algo_selected_links = algorithm_options[a].links;
    // Sets the information box about the active algorithm.
    let algorithm_info = `<div><h3>${algo_selected_label} Prime Number Algorithm</h3>`;
    // Runs through all provided links for the given algorithm.
    for (let i = 0; i < algo_selected_links.length; i++) {
        algorithm_info += `<h4><a href='${algo_selected_links[i]}'>Algorithm Source Reference #${i + 1}</a></h4>`;
    }
    // Closes the information box about the active algorithm with its description.
    algorithm_info += `<p>${algo_selected_description}</p></div>`;

    // Builds dynamic selector to remember actively selected algorithm.
    const algorithm_selector_options = Object.entries(algorithm_options)
        // Builds a new array based on the algorithm options to populate and control the selector.
        .map(([key, option]) => {
            const algorithm_selected = key === a ? "selected" : "";
            return `<option value="${key}" ${algorithm_selected}>${option.label}</option>`;
        })
        // Concatenates all of the options together.
        .join("");

    // Reads the debug parameter in the path, falling back to the default of 0 or false if none provided.
    const d = req.query.d === "1" ? 1 : 0;
    // Sets the global debug setting for this session.
    // Evaluates if "d" is equal to 1, and returns true or false for the global debug setting.
    globalThis.is_debug = d === 1;

    // Begins internal stylesheet.
    const stylesheet = `<style>
       /* Fixed viewport container with scrollbars to allow for virtualisation of primes table. */
       #viewport {
          width: fit-content;      /* Ensures viewport scales to match the smaller widths of the virtual table. */
          max-width: 100%;         /* Forces viewport to match full window size. */
          max-height: 70vh;        /* Caps height at 70% screen so that large tables can scroll. */
          overflow: auto;          /* Automatically keeps the table hidden outside the viewport. */
          border: 2px solid black; /* Provides an outline for the viewport. */
          margin-top: 1em;         /* Provides some spacing from the text above. */
          font-family: monospace;  /* Sets monospace fonts for a mathematical aesthetic. */
        }
        
        /* Provides a space to allow space for scrollbars. */
        #spacer { position: relative; }
        
        /* Styling for the table which updates and displays dynamically within the viewport. */
        #virtual-table {
          position: absolute;        /* Ensures the viewport acts like a standard div within the viewport. */
          border-collapse: collapse; /* Condenses the table by forcing cells to share borders. */
        }
        
        /* Basic styling for the table cells. */
        #virtual-table td {
          border: 1px solid black;
          text-align: center;
        }
      </style>`;

    // Starts the form section.
    const form_pre = `<form method="GET" action="/" style="display: flex; gap: 1rem; align-items: end;">`;
    // Closes the form section.
    const form_post = `</form>`;

    // N text field. Corresponds to the "n" parameter.
    const prime_input = `
        <div>
          <label for="n">N Primes (Max: ${globalThis.max_limit}):</label></br>
          <input type="number" id="n" name="n" min="0" value="${n}" required>
        </div>
`;

    // Algorithm selector. Corresponds to the "a" parameter.
    const algorithm_selector = `
         <div>
           <label for="a">Algorithm</label></br>
           <select id="a" name="a">
             ${algorithm_selector_options}
           </select>
         </div>
`;

    // Debug checkbox. Corresponds to the "d" parameter.
    const debug_checkbox = `
        <div>
          <label for="d">
            <input type="checkbox" id="d" name="d" value="1" ${d === 1 ? "checked" : ""}>
            Debug Mode
          </label>
        </div>
`;

    // Button to submit the form.
    const submit_button = `<button type="submit" style="padding: 0.5em 1em;">Rebuild</button>`;

    // Displays logs in the terminal only if debug mode is active.
    if (globalThis.is_debug) {
        process.stdout.write(`\n`);
        console.log(`\x1b[100m%s\x1b[0m`, `(Web page refreshed: passing N = ` + n + `)`);
        for (let option of Object.values(algorithm_options)) {
            if (option.function === algorithm) {
                process.stdout.write(`\n`);
                console.log(`Using the "` + option.label + `" algorithm.`);
                process.stdout.write(`\n`);
            }
        }
    }

    // Generates an array of prime numbers for a maximum of the user-provided N value.
    primes = algorithm(n);

    // Adds a dummy value to the start of the prime algorithm.
    primes.unshift(1);

    // Outputs the prompt in debug mode since web log has displaced it.
    if (globalThis.is_debug) {
        console.log(`\x1b[93m%s\x1b[0m`, `How many prime numbers would you like?`);
    }

    // Virtualisation table container, intended to handle N=[Really-Big-Number] scenarios.
    const prime_html = `
      <div id="viewport">
        <div id="spacer">
          <table id="virtual-table"></table>
        </div>
      </div>

      <script>
        // Converts the passed primes array back into a parsable object to allow iteration.
        const primes = ${JSON.stringify(primes)};
        // Passes the N value into the script.
        const n = ${n};
        // Calculates the total number of primes plus 1 to accurately reflect table cell count.
        const n_total = n + 1;
        
        const viewport = document.getElementById("viewport");
        const spacer = document.getElementById("spacer");
        const table = document.getElementById("virtual-table");
    
        // Poll the string length of the square of the largest prime number.
        const largest_product = primes[n] * primes[n];
        const largest_product_length = String(largest_product).length;
    
        // Sets up the cell height to fixed in order to scale the vertical scrollbar.
        const cell_height = 38;
        // The amount of cells which should be rendered around the viewport.
        const cell_buffer = 3;
    
        // Creates array to calculate the widths of the largest value per each column.
        const col_widths = new Array(n_total);
        // Creates array to denote the position at which each column begins at.
        const col_offsets = new Array(n_total + 1);
        // Initialises the first column's offset to 0.
        col_offsets[0] = 0;
    
        // Populates the column arrays.
        for (let i = 0; i < n_total; i++) {
            // Calculate the largest number at the bottom of the column.
            const max_col_value = primes[i] * primes[n];
            // Polls the string length of the largest value in the column.
            const max_col_value_length = String(max_col_value).length;
            // Values balanced to keep the columns as square and tight as possible.
            const col_width = Math.max(32, (max_col_value_length * 10) - 4);
            // Adds the column width to the array.
            col_widths[i] = col_width;
            // Adds the current column width and previous column width to place the cell position for the scroll bar. 
            col_offsets[i + 1] = col_offsets[i] + col_width;
        }

        // Spacer width correctly scales to the total dynamic width of all columns.
        spacer.style.width = col_offsets[n_total] + "px";
        // Spacer height correctly scales to the total height of all rows.
        spacer.style.height = (n_total * cell_height) + "px";
    
        // Returns the column required to render next at the given horizontal scroll position.
        function find_col_at_x(scroll_pos) {
            for (let col = 0; col < n_total; col++) {
            // Check if the next column starts after the current horizontal scroll position.
            if (col_offsets[col + 1] > scroll_pos) {
              return col;
            }
          }
          return n_total - 1;
        }
    
        // Calculates and renders only the required cells visible within the viewport.
        function render_cells() {
            // Returns the scroll position while scrolling left.
            const scroll_left = viewport.scrollLeft;
            // Returns the scroll position while scrolling right.
            const scroll_right = scroll_left + viewport.clientWidth;
            
            // Calculates the starting horizontal position of the current column.
            const col_start = Math.max(0, find_col_at_x(scroll_left) - cell_buffer);
            // Calculates the end horizontal position of the current column.
            const col_end = Math.min(n_total - 1, find_col_at_x(scroll_right) + cell_buffer);
            
            // Calculates the starting vertical position of the current row.
            const row_start = Math.max(0, Math.floor(viewport.scrollTop / cell_height) - cell_buffer);
            // Calculates the end vertical position of the current row.
            const row_end = Math.min(n_total - 1, Math.ceil((viewport.scrollTop + viewport.clientHeight) / cell_height) + cell_buffer);
            
            // Transform the table using the calculated offsets of the start of each column and row.
            table.style.transform = "translate(" + col_offsets[col_start] + "px, " + (row_start * cell_height) + "px)";
    
            // Start building the viewport HTML per scroll calculation.
            let viewport_html = "";
            // Loop on each row of cells.
            for (let row_pos = row_start; row_pos <= row_end; row_pos++) {
                // Start the row.
                viewport_html += "<tr>";
                // Loop on each column in the current row.
                for (let col_pos = col_start; col_pos <= col_end; col_pos++) {
                    // Initialise empty strings for strong text.
                    let strong_pre = "";
                    let strong_post = "";
                    // Calculate the difference of the row from the column, regardless of which is larger.
                    let pos_diff = Math.abs(row_pos - col_pos);
                    // Calculate the difference in value between the smallest value (always 1) and the N value.
                    let max_diff = Math.max(1, n);
                    // Calculate the scaled difference of the current position to the maximum difference.
                    // 200 is provided as the maximum value, as it corresponds to hue closest to the square.
                    let scaled_diff = Math.round(200 * (1 - pos_diff / max_diff));
                    // Return a string for the cell colour, using the scaled difference value for the hue.
                    // Hue will show on a spectrum from red to blue.
                    let bg_colour = "background: hsl(" + scaled_diff + " 80% 50%);";
    
                    // Set the styling for the X and Y axis labels (the primes row and column).
                    if (row_pos === 0 || col_pos === 0) {
                        strong_pre = "<strong>";
                        strong_post = "</strong>";
                        bg_colour = "background: darkslategrey; color: white;";
                        // Set the top left corner cell to have a black background instead.
                        if (row_pos === col_pos) {
                            bg_colour = "background: black; color: white;";
                        }
                    }
                    // Set all squared prime cells to a pink hue value, to distinguish it from the maximum blue.
                    if (row_pos === col_pos && row_pos !== 0) {
                        bg_colour = "background: hsl(250 80% 85%);";
                    }
    
                    // Calculate each prime together for the current row by the current column.
                    let prime_result = primes[row_pos] * primes[col_pos];
                    
                    // If the prime result is "1", it's the top-left corner, so just show a multiplication sign.
                    if (prime_result === 1) prime_result = "x";
                    
                    // Put all of the column data together with their unique styling.
                    viewport_html += "<td style='width:" + col_widths[col_pos] + "px; height:" + cell_height + "px; " + bg_colour + "'>" + strong_pre + prime_result + strong_post + "</td>";
                }
                // Close the row.
                viewport_html += "</tr>";
            }
            // Update the table within the viewport with the latest updates.
            table.innerHTML = viewport_html;
        }
    
        // Updates the viewport content on scroll.
        viewport.addEventListener("scroll", () => requestAnimationFrame(render_cells));
        // Updates the viewport content on window resize.
        window.addEventListener("resize", render_cells);
        // Calls the cell renderer to initialise.
        render_cells();
      </script>
    `;

    // Ends performance timestamp.
    let end = performance.now();
    let table_time_taken = (end - start).toFixed(3);

    // Formats the generation time in milliseconds.
    let performance_time = `<div>Generated ${primes.length - 1} prime numbers in ${globalThis.time_taken} ms</div>`;

    // Displays the array of all prime numbers generated.
    if (globalThis.is_debug) {
        performance_time += `<div>Table build time: ${table_time_taken} ms</div>`;
        performance_time += `<div style="width:100%;word-wrap: break-word;">Generated prime numbers: ${primes}</div>`;
    }

    // Sends the requested prime number grid.
    return res.send(stylesheet + form_pre + prime_input + algorithm_selector + debug_checkbox + submit_button + form_post + algorithm_info + performance_time + prime_html);
});

app.listen(3000, function () {
    // Only displays the listener at launch if debug is set to active.
    if (globalThis.is_debug) console.log(`\x1b[100m%s\x1b[0m`, `Server listening on port 3000 (host port 9000)`);
});

/**
 * The terminal function used calculate and return a grid of multiplied prime numbers.
 *
 * @returns {void}
 */
function primes_table(primes_table) {

    // Forces a new line to ensure correct spacing.
    process.stdout.write(`\n`);

    // Loops through the Y-axis of the multiplication table.
    // TODO #5: Determine if there is a refined system for this, as prime_y and prime_x may not be optimal.
    for (let prime_y of primes_table) {
        // Outputs a pipe at the start of the row.
        // TODO #6: Determine if there is a better system for creating a terminal table; something akin to markdown.
        process.stdout.write(`| `);

        // Loops through the X-axis of the multiplication table in order to create the multiplication resultant values.
        for (let prime_x of primes_table) {
            // Multiplies the current X-axis by the current Y-axis.
            // TODO #7: A far better system may be to use the array.map() function, refactor with that in mind.
            let prime_result = prime_y * prime_x;

            // Forces the dummy value to be blank, with a space for simple padding.
            // TODO #8: See TODO #3.
            if (prime_result === 1) {
                prime_result = 'x';
            }
            // Outputs resultant value with padding so all values are on the same line.
            // TODO #9: Is there a better system for outputting to terminal with Node.js?
            // TODO #10: Is there a way to determine required padding for all values in a column?
            //  Perhaps use Math.max with array.map() in conjunction?
            process.stdout.write(`${prime_result} | `);
        }
        // Once the X-axis loop completes, create a new line.
        process.stdout.write(`\n`);
    }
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
                primes_table(primes);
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
                                // Begins response text, shared between result states.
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
                                // Begins response text, shared between result states.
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
                                // In all other invalid responses, return a generic warning to the user.
                                process.stdout.write(`\x1b[33mWarning: Invalid answer!`);
                        }
                        // Clears the font colour.
                        process.stdout.write(`\x1b[0m\n`);
                    }
                    break;
                case 'debug on':
                case 'dbug on':
                    // Begins response text, shared between result states.
                    process.stdout.write(`\n\x1b[92mDebug mode activ`);
                    // Only executes if debug mode is inactive.
                    // Else, reminds user it is already active.
                    if (!globalThis.is_debug) {
                        // Indicates the debug mode has just now been activated.
                        process.stdout.write(`ated!`);
                        // Toggles the debug mode from off to on.
                        globalThis.is_debug = !globalThis.is_debug;
                    } else {
                        // Indicates debug is already active.
                        process.stdout.write(`e.`);
                    }
                    // Reset the text font colour to white.
                    process.stdout.write(`\x1b[0m\n`);
                    break;
                case 'debug off':
                case 'dbug off':
                    // Begins response text, shared between result states.
                    process.stdout.write(`\n\x1b[92mDebug mode `);
                    // Only executes if debug mode is active.
                    // Else, reminds user it is already inactive.
                    if (globalThis.is_debug) {
                        // Indicates debug is now inactive.
                        process.stdout.write(`deactivated!`);
                        // Toggles the debug mode from on to off.
                        globalThis.is_debug = !globalThis.is_debug;
                    } else {
                        // Indicates debug is already inactive.
                        process.stdout.write(`inactive.`);
                    }
                    // Reset the text font colour to white.
                    process.stdout.write(`\x1b[0m\n`);
                    break;
                case 'help':
                case 'hlp':
                    // Limitation tooltip.
                    process.stdout.write(`\n\x1b[94m`);
                    process.stdout.write(`On N limitation:`);
                    process.stdout.write(`\x1b[0m`);
                    process.stdout.write(`\n`);
                    process.stdout.write(`- The maximum value N can be is ` + globalThis.max_limit);

                    // List of commands begins.
                    process.stdout.write(`\n\n\x1b[93m`);
                    process.stdout.write(`List of useful commands:`);
                    process.stdout.write(`\x1b[0m`);
                    process.stdout.write(`\n`);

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
                            active_algo_id = option.id;
                            active_algo_label = option.label;
                        }
                        process.stdout.write(`\n`);
                        process.stdout.write(`(use '` + option.id + `')`);
                        process.stdout.write(`\n`);
                        process.stdout.write(`- ` + option.description);
                        process.stdout.write(`\n`);
                    }

                    prompt = `Which prime number generation algorithm which you like to use? (` + active_algo_id + `)`;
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
                    prompt = 'Are you sure you would like to exit? ';
                    state = 1;
                    while (state === 1) {
                        // Exit defaults to yes.
                        const confirm = await rl.question(`\n\x1b[91m` + prompt + ` (Y)/N\x1b[0m\n`);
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
                                process.stdout.write(`\n\x1b[33mWarning: Invalid answer!\x1b[0m\n`);
                        }
                    }
                    break;
                case 'exit y':
                case 'bye y':
                    process.stdout.write(`\nGoodbye!\n`);
                    rl.close();
                    process.exit(0);
                    break;
                case '':
                    console.log(`\x1b[33m%s\x1b[0m`, `\nWarning: Please input a value.`);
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