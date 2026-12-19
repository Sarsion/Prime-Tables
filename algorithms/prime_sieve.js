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
        throw new TypeError("Non-integer value provided.");
    }

    // Initialises process start timestamp, regardless of whether debug mode is active.
    let start = 0;

    // Checks the state of debug mode.
    if (globalThis.is_debug) {
        // Pulls the current timestamp to benchmark this algorithm's efficiency.
        start = performance.now();
    }

    // If N is 1, N * N would be 1.
    // We need N * N to be 1 * 2 in this circumstance.
    // This will impact performance, but will ensure all possible numbers are caught.
    let limit = n * (n + 1);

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

            // Dumps performance data if debug mode is active, as globally specified in app.js.
            if (globalThis.is_debug) {

                // Ends performance timestamp.
                let end = performance.now();

                // Formats the generation time in milliseconds.
                console.log(`Generated ${a.length} prime numbers in ${(end - start).toFixed(3)} ms`);

                // Displays the array of all prime numbers generated.
                console.log("Generated prime numbers:", a);
            }

            // Returns the array of generated primes.
            return a;
        }
    }

}