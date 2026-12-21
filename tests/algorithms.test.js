const {describe, it, beforeEach} = require("node:test");
const assert = require("node:assert/strict");

// Imports all algorithm for verification.
const basic = require("../algorithms/prime_basic.js");
const quick = require("../algorithms/prime_quick.js");
const sieve = require("../algorithms/prime_sieve.js");
const small = require("../algorithms/prime_small.js");

const algorithms = [
    {name: "Basic", fn: basic.algorithm},
    {name: "Quick", fn: quick.algorithm},
    {name: "Sieve", fn: sieve.algorithm},
    {name: "Small", fn: small.algorithm},
];

// Run each algorithm through the testing process.
for (const {name, fn} of algorithms) {
    describe(`Prime Algorithm: ${name}`, () => {
        beforeEach(() => {
            // Force global values to reset on each iteration to prevent cross-contamination between tests.
            globalThis.is_debug = false;
            globalThis.max_limit = 10000;
        });

        it("Generates an array of [2] when N = 1.", () => {
            assert.deepEqual(fn(1), [2]);
        });

        it("Generates the first 5 primes accurately.", () => {
            assert.deepEqual(fn(5), [2, 3, 5, 7, 11]);
        });

        it("Generates the first 10 primes accurately.", () => {
            assert.deepEqual(fn(10), [2, 3, 5, 7, 11, 13, 17, 19, 23, 29]);
        });

        it("Generates the 1000th prime number correctly as 7919.", () => {
            const result = fn(1000);
            assert.equal(result.length, 1000);
            assert.equal(result[result.length-1], 7919);
        });

        it("Clamps provided N to global maximum if exceeded.", () => {
            globalThis.max_limit = 50;
            const result = fn(10000);
            assert.equal(result.length, 50);
        });

        it("Debug logs without error in the prime number generation.", () => {
            globalThis.is_debug = true;
            const result = fn(3);
            assert.deepEqual(result, [2, 3, 5]);
        });

        it("All prime numbers generated increase in size and are valid primes.", () => {
            const primes = fn(100);
            for (let i = 0; i < primes.length; i++) {
                const prime = primes[i];
                assert.ok(prime >= 2, `Expected ${prime} should be >= 2.`);
                if (i > 0) {
                    assert.ok(prime > primes[i - 1], `Expected ${prime} > ${primes[i - 1]}`);
                }
                // Using the Quick method, ensure no divisors up to the square root of N.
                for (let divisor = 2; divisor * divisor <= prime; divisor++) {
                    assert.notEqual(prime % divisor, 0, `${prime} should not be divisible by ${divisor}.`);
                }
            }
        });

        it("Allows N to be exactly the global max limit for N, without clamping.", () => {
            globalThis.max_limit = 25;
            const result = fn(25);
            assert.equal(result.length, 25);
            // The 25th prime is 97.
            assert.equal(result[24], 97);
        });

        it("Records a a valid time taken numeric value.", () => {
            globalThis.time_taken = undefined;
            fn(20);
            assert.equal(typeof globalThis.time_taken, "string");
            assert.ok(!Number.isNaN(Number(globalThis.time_taken)));
            assert.ok(Number(globalThis.time_taken) >= 0);
        });

        it("Generates a fresh array that is unaffected with each run.", () => {
            const firstRun = fn(3);
            firstRun.unshift(1);
            const secondRun = fn(3);
            assert.deepEqual(secondRun, [2, 3, 5]);
        });

        it("Successfully throws TypeError on invalid inputs", () => {
            const invalid_inputs = [-1, -100, 2.5, "5", null, undefined, NaN, {}];
            for (const invalid_input of invalid_inputs) {
                assert.throws(() => fn(invalid_input), TypeError);
            }
        });
    });
}