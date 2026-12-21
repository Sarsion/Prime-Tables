module.exports = {algorithm};

/**
 * Inspired refactoring of Ayann's "Basic Prime Check Algorithm".
 * https://www.tutorialspoint.com/article/how-to-generate-prime-numbers-in-javascript
 * Builds an array of prime numbers index at a maximum for a user-given value.
 * @param n The user-provided value of total prime numbers.
 * @returns {*[]} An array of prime numbers of a specified length.
 */
function algorithm(n) {
    // If the passed N value is not an appropriate integer, throw an error.
    if (!Number.isInteger(n) || n < 0) {
        throw new TypeError(`Non-integer value provided.`);
    }

    // For performance reasons, the maximum value of N has been hard-coded to a reasonably high value.
    // N cannot exceed this value, but a result is still nice to return, so clamp to this upper bound.
    if (n > globalThis.max_limit) {
        const limit_warning = `\x1b[33mWarning:Provided N (${n}) is greater than the performance maximum value ${globalThis.max_limit}.\x1b[0m\n`;
        // Sets N to globally defined hard-coded maximum value.
        n = globalThis.max_limit;
        console.log(limit_warning)
    }

    // Initialises process start timestamp, regardless of whether debug mode is active.
    // Pulls the current timestamp to benchmark this algorithm's efficiency.
    let start = performance.now();

    // Initialises the return array "a", "i" and "j" variables for use throughout the function.
    let a = [], i, j, is_prime;

    // Starts the prime array "i" to begin at 1, and increments by 1 for every iteration.
    for (i = 1; ; i++) {
        // Sets the prime check to true at this stage by default.
        is_prime = true;

        // 1 is not a prime number, so set the prime check to false.
        if (i === 1) {
            is_prime = false;
        }

        // Check for any divisible numbers from 2 up to one below the "i" limit.
        for (j = 2; j < i; j++) {
            if (i % j === 0) {
                is_prime = false;
                break;
            }
        }

        // If prime check is true and the "i" limit is larger than 1, it is a prime number.
        if (is_prime && i > 1) {
            a.push(i);
        }

        // Checks if the array length is equal to the user-provided value.
        // If so, ends the "i" loop and returns the array of prime numbers.
        if (a.length === n) {

            // Ends performance timestamp.
            let end = performance.now();

            globalThis.time_taken = (end - start).toFixed(3);

            // Dumps performance data if debug mode is active, as globally specified in app.js.
            if (globalThis.is_debug) {
                // Formats the generation time in milliseconds.
                console.log(`Generated ${a.length} prime numbers in ${globalThis.time_taken} ms`);

                // Displays the array of all prime numbers generated.
                console.log(`Generated prime numbers:`, a);
            }

            // Returns the array of generated primes.
            return a;
        }
    }

}