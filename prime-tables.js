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
    console.log("Application loaded! Default N = 3.");
    primes = prime_number_algorithm(3);
    prime_number_generator(primes);
});

/**
 * The full function to calculate and return a grid of multiplied prime numbers.
 *
 * @returns {string}
 */
function prime_number_generator(primes_table) {

    // Initialises the HTML output for the web browser.
    let prime_table = "";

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

/**
 * Inspired refactoring of Justin Fernald's "Insanely Small Prime Number Generator in JavaScript".
 * Builds an array of prime numbers index at a maximum for a user-given value.
 * @param n The user-provided value of total prime numbers.
 * @returns {*[]} An array of prime numbers.
 */
function prime_number_algorithm(n) {
    // Initialise the return array with a dummy value.
    // Initialises "i" and "j" variables for use throughout the function.
    let a = [1], i, j;
    // Starts the prime array "i" to begin at 2, and increments by 1 for every iteration.
    for (i = 2; ; i++) {
        // Repeats a check for a prime array beginning with 2.
        // Checks the modulo operation of the current "i" value by the current "j" value.
        // If i%j results in 0, the loop breaks as the values divide evenly.
        for (j = 2; i % j; j++) {
            // Intentional empty body to simply iterate "j".
        }

        // Checks if "i" is greater than "j", and if not, pushes "i" into the array.
        // This is because a "0" modulo result where "i" is not greater at this stage means the numbers are equal.
        i > j || a.push(i);

        // Checks if the array length is equal to the user-provided value plus 1.
        // If so, ends the "i" loop and returns the array of prime numbers.
        if (a.length === n + 1) {
            return a;
        }
    }
}