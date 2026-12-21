module.exports = {algorithm};

/**
 * Inspired refactoring of Ayann's "Optimised Prime Generator Function".
 * https://www.tutorialspoint.com/article/how-to-generate-prime-numbers-in-javascript
 * Checks divisors up to the square root of the number.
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

    // Initialises the return array "a".
    // Sets "i" as 2 to start the while loop.
    let a = [], i = 2;

    // Keep checking numbers until we have reached N total prime numbers.
    while (a.length < n) {
        if (is_prime(i)) {
            a.push(i);
        }
        i++;
    }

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

function is_prime(i) {
    if (i <= 1) return false;
    if (i <= 3) return true;
    if (i % 2 === 0 || i % 3 === 0) return false;

    for (let j = 5; j * j <= i; j += 6) {
        if (i % j === 0 || i % (j + 2) === 0) {
            return false;
        }
    }
    return true;
}