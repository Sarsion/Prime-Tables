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
        throw new TypeError("Non-integer value provided.");
    }

    // Initialises process start timestamp, regardless of whether debug mode is active.
    let start = 0;

    // Checks the state of debug mode.
    if (globalThis.is_debug) {
        // Pulls the current timestamp to benchmark this algorithm's efficiency.
        start = performance.now();
    }

    // Initialises the return array "a".
    // Sets "i" as 2 to start the while loop.
    let a = [], i = 2;

    // Keep checking numbers until we have reached N total prime numbers.
    while (a.length < n) {
        if (isPrime(i)) {
            a.push(i);
        }
        i++;
    }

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

function isPrime(num) {
    if (num <= 1) return false;
    if (num <= 3) return true;
    if (num % 2 === 0 || num % 3 === 0) return false;

    for (let i = 5; i * i <= num; i += 6) {
        if (num % i === 0 || num % (i + 2) === 0) {
            return false;
        }
    }
    return true;
}