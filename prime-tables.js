const express = require("express");
const app = express();

// Returns a prime number multiplication grid when loading localhost:9000.
// TODO #1: Enable the ability to pass and update the num value based on user input.
//  Determine whether an API path param or a text box would be preferable. Maybe both?
app.get("/", function (req, res) {

    console.log("Web page refreshed.")

    let prime_table = prime_number_generator();

    // Sends the requested prime number grid.
    return res.send(prime_table);
});

// Begin listening on port 3000, and outputs all data to terminal window.
app.listen(3000, function () {
    console.log("Application loaded! Default N = 3.")
    prime_number_generator();
});

/**
 * The full function to calculate and return a grid of multiplied prime numbers.
 *
 * @returns {string}
 */
function prime_number_generator () {

    // Initialises the HTML output for the web browser.
    let prime_table = "";

    // Creates a basic list of prime numbers up to 109.
    // TODO #2: Replace with algorithmic prime number generator function.
    let primes = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97, 101, 109];

    // Initialises the N value to create the N+1 grid of prime multiplications.
    // TODO #3: Replace with user-requested input function.
    let num = 10;

    // Restricts the primes array into an array no greater than the N value.
    // This ensures that the resultant N + 1 grid is limited (e.g. if N = 3, grid is 4 by 4).
    let primes_table = primes.slice(0, num);

    // Pushes a dummy value to the start of the array in order to pad table.
    // TODO #4: Is there a better way to bypass the first cell?
    primes_table.unshift(1);
    // Loops through the Y-axis of the multiplication table.
    // TODO #5: Determine if there is a refined system for this, as prime_y and prime_x may not be optimal.
    for (let prime_y of primes_table) {
        // Outputs a pipe at the start of the row.
        // TODO #6: Determine if there is a better system for creating a terminal table; something akin to markdown.
        process.stdout.write(`| `);
        prime_table += `| `;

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
            process.stdout.write(`${prime_result} | `);
            prime_table += `${prime_result} | `;
        }
        // Once the X-axis loop completes, create a new line.
        process.stdout.write(`\n`);
        prime_table += "</br>";
    }
    return prime_table;
}