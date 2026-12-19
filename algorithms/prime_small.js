module.exports = {algorithm};

/**
 * Inspired refactoring of Justin Fernald's "Insanely Small Prime Number Generator in JavaScript".
 * Builds an array of prime numbers index at a maximum for a user-given value.
 * @param n The user-provided value of total prime numbers.
 * @returns {*[]} An array of prime numbers of a specified length.
 */
function algorithm(n) {
    // If the passed N value is not an appropriate integer, throw an error.
    if (!Number.isInteger(n) || n < 0) {
        throw new TypeError(`Non-integer value provided.`);
    }

    // Initialises process start timestamp, regardless of whether debug mode is active.
    let start = 0;

    // Checks the state of debug mode.
    if (globalThis.is_debug) {
        // Pulls the current timestamp to benchmark this algorithm's efficiency.
        start = performance.now();
    }

    // Initialises the return array "a", "i" and "j" variables for use throughout the function.
    let a = [], i, j;
    // Starts the prime array "i" to begin at 2, and increments by 1 for every iteration.
    for (i = 2; ; i++) {
        // Repeats a check for the prime array beginning at 2.
        // Checks the modulo operation of the current "i" value by the current "j" value.
        // If i % j results in 0, the loop breaks as the values divide evenly.
        for (j = 2; i % j; j++) {
            // Intentional empty body to simply iterate "j".
        }

        // Checks if "i" is greater than "j", and if not, pushes "i" into the array.
        // This is because a "0" modulo result where "i" is not greater at this stage means the numbers are equal.
        i > j || a.push(i);

        // Checks if the array length is equal to the user-provided value.
        // If so, ends the "i" loop and returns the array of prime numbers.
        if (a.length === n) {

            // Dumps performance data if debug mode is active, as globally specified in app.js.
            if (globalThis.is_debug) {

                // Ends performance timestamp.
                let end = performance.now();

                // Formats the generation time in milliseconds.
                console.log(`Generated ${a.length} prime numbers in ${(end - start).toFixed(3)} ms`);

                // Displays the array of all prime numbers generated.
                console.log(`Generated prime numbers:`, a);
            }

            // Returns the array of generated primes.
            return a;
        }
    }
}