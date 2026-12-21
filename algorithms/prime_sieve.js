module.exports = {algorithm};

/**
 * Inspired refactoring of the ancient "Sieve of Eratosthenes" algorithm.
 * Checks for the composite value, rather than prime values.
 * Composite being a number that can be multiplied by at least two smaller integers.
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

    // Uses the Prime Number Theorem upper bound to create a limit to sieve primes from.
    // This initially used an N*N approach, but this naturally caused memory exhaustion at larger N values.
    // The math calculation here will return a limit which closely above the Nth prime.
    // This will vastly improve the speed of the sieve process.
    // Adds 2 to each N value in order to capture N values lower than 5.
    let limit = Math.ceil((n + 2) * Math.log((n + 2) * Math.log(n + 2)));

    // Generate a sieve array filled with true values.
    const sieve = new Array(limit + 1).fill(true);

    // As 0 and 1 are not prime, set them to false by default.
    sieve[0] = sieve[1] = false;

    // Find the squares of the current "i" value, up to the N * (N + 1) limit.
    for (let i = 2; i * i <= limit; i++) {
        if (sieve[i]) {
            // Mark all multiples of "i" as non-prime.
            for (let j = i * i; j <= limit; j += i) {
                // Set the square as false.
                sieve[j] = false;
            }
        }
    }

    // Initialises the return array "a" and "i" variables for use throughout the function.
    let a = [], i;

    // Up to the given N * (N + 1) limit, check the veracity of all sieve indices.
    for (i = 2; i <= limit; i++) {
        // If the current index is true, add its value to the prime number array.
        if (sieve[i]) {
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