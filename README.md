# Prime Tables v1.0.0
A Node.js tool written with JavaScript which outputs a user-specified "N+1 x N+1" grid of a multiplication table of prime numbers. The maximum N value this system can safely provide has been hard-coded to `425,000`.

The project can run in either Node.js, or a Docker container with all node modules and packages handled within the container.

Can be interfaced with via terminal or by visiting http://localhost:3000 after launched.

## How to Run

### Option 1: Node.js (recommended)

1. In a console window, execute: 
   1. `cd [path-to-project-directory]`
   2. `npm install`
2. `node app.js` or `npm start`
3. Visit `localhost:3000` to use the web interface.
4. To run in debug mode: 
   1. `node app.js --debug` 
   2. Or: `npm run debug`
5. To execute test suite:
   1. `npm test`

### Option 2: Docker Compose

1. Download and install Docker
   1. [Sign up for a free Docker account](https://hub.docker.com/)
   2. [Instructions to download and install Docker](https://docs.docker.com/desktop/)
2. Git Clone or download the project the source code
   1. If using the compressed source code archive, unpack to your preferred directory.
3. To launch, in a terminal, execute: 
   1. `cd [path-to-project-directory]`
   2. `npm run docker:run`
      1. Or `docker compose run --rm app`
      - `--rm` is important to include so that the container removes itself after exiting, else new containers are created each time.
4. After Docker environment completes setup, you will be prompted for user input for providing the `N` value of prime numbers to generate, or to access the `help` menu.
5. Visit `localhost:3000` to use the web interface.
6. To run in debug mode:
   1. `npm run docker:test`
      1. Or `docker compose run app node app.js --debug`
7. If making any changes to the source code, it is recommended to rebuild the docker container:
   1. `npm run docker:up`
      1. Or `docker compose up --build`

## Web Interface

Access by visiting http://localhost:3000 in a browser window.

The goal for this interface was to provide an improved UX over interacting with the terminal. At large N values, it becomes difficult to navigate the primes table in the terminal.

Similarly, at larger N values in the web interface, a full table of prime number multiplications can overwhelm the browser.

To alleviate this, the system provides a viewport to dynamically build and display cells in a table corresponding to your scroll position, both vertically and horizontally. This virtualisation ensures that the time to render is minimised.

For fun, the system will also colour-code the cells according to their proximity to the squares of primes. The squares of primes themselves have a distinctive value to differentiate from the primes heatmap surrounding.

### Form Controls

All values input in this form will correspond to values in the URI parameters.

- `N Primes (Max: 425000)` (`n`):
  - A numeric text field to allow user to input an N value.
    - Any values 0 or below will default to a value of 3.
    - Any values greater than 425000 will clamp to that limit.
    - Can hit return in this field to update the form.
- `Algorithm` (`a`):
  - A selector dropdown to swap the currently active algorithm.
    - The selector will highlight the currently active choice.
- `Debug Mode` (`d`):
  - A checkbox to allow debug mode to become active for the duration of the session.
    - This provides additional data on the web page, and in the terminal console log, such as:
      - The table rendering time.
      - The full array of prime numbers.
- `Rebuild`
  - A button to submit the form.

## Terminal Interface

In addition to providing a N value for the primes table generation, a menu system provides the user to change some configuration at runtime.

### Options:

- `help`, `hlp`:
  - You are here!
- `algorithm`, `algo`:
  - Displays a list of prime-generating algorithms to choose from.
  - Tip: Performance differences are more apparent with debug mode on!
- `clear`, `cls`:
  - Clears the terminal window.
  - Tip: History is retained, scroll up!
- `debug`, `dbug`:
  - Asks if you would like to enable debug mode.
  - Tip: use `debug on`/`debug off` or `dbug on`/`dbug off` to force.
- `exit`, `bye`:
  - Asks if you would like to exit the program.
  - Tip: use `exit y` or `bye y` to force.

## Algorithms

### Small
Default, most code-efficient algorithm, inspired by [Justin Fernald's "Insanely Small Prime Number Generator in JavaScript"](https://github.com/justinfernald/Insanely-Small-Prime-Number-Generator-In-JavaScript), which aims to write the least amount of code required to generate an array of prime numbers.

### Basic

[Simplified prime number generation code](https://www.tutorialspoint.com/article/how-to-generate-prime-numbers-in-javascript), stepping through each number to determine whether it is a prime by checking the current value has no divisors smaller than it.

### Quick

[Improved prime number generation code](https://www.tutorialspoint.com/article/how-to-generate-prime-numbers-in-javascript) by solely checking for divisors up to each square root of the number being assessed.

### Sieve of Eratosthenes

[One of](https://www.tutorialspoint.com/article/how-to-generate-prime-numbers-in-javascript) the most [ancient algorithms](https://en.wikipedia.org/wiki/Sieve_of_Eratosthenes) to find prime numbers. Useful for benchmarking.

#### Note:
- In normal circumstances, this method would use the N value to look for primes less than this value.
- However, for our purposes this N is used as part of the [Prime Number Theorem upper bound calculation](https://stackoverflow.com/questions/58331674/how-to-set-upper-bound-in-array-size-in-nth-prime-using-eratoshenes-sieve), in order to calculate a reasonable sieve limit number above the desired Nth prime.
- e.g. N = 1000 gives a sieve limit of 8841, with the 1000th prime being 7919.

## Design goal
- Allow user to input a value of N to generate a grid with dimensions of N+1 x N+1.
- Each cell must contain a multiplication of the prime number in the X-axis by the prime number in the Y-axis.
- Prime numbers must be generated by the application as required, rather than deriving from any hard-coded array.

### Expected primes multiplication table when N is 3
```
| x | 2 | 3 | 5 |
| 2 | 4 | 6 | 10 |
| 3 | 6 | 9 | 15 |
| 5 | 10 | 15 | 25 |
```

### Expected primes multiplication table when N is 10
```
| x | 2 | 3 | 5 | 7 | 11 | 13 | 17 | 19 | 23 | 29 |
| 2 | 4 | 6 | 10 | 14 | 22 | 26 | 34 | 38 | 46 | 58 |
| 3 | 6 | 9 | 15 | 21 | 33 | 39 | 51 | 57 | 69 | 87 |
| 5 | 10 | 15 | 25 | 35 | 55 | 65 | 85 | 95 | 115 | 145 |
| 7 | 14 | 21 | 35 | 49 | 77 | 91 | 119 | 133 | 161 | 203 |
| 11 | 22 | 33 | 55 | 77 | 121 | 143 | 187 | 209 | 253 | 319 |
| 13 | 26 | 39 | 65 | 91 | 143 | 169 | 221 | 247 | 299 | 377 |
| 17 | 34 | 51 | 85 | 119 | 187 | 221 | 289 | 323 | 391 | 493 |
| 19 | 38 | 57 | 95 | 133 | 209 | 247 | 323 | 361 | 437 | 551 |
| 23 | 46 | 69 | 115 | 161 | 253 | 299 | 391 | 437 | 529 | 667 |
| 29 | 58 | 87 | 145 | 203 | 319 | 377 | 493 | 551 | 667 | 841 |
```

## Current version limits

- The maximum N value this system can safely provide has been hard-coded to `425000`.
  - This is due to JavaScript memory exhaustion trying to calculate massive values using certain algorithms. Adjust this maximum at your discretion.
- No user configuration retained between sessions.

## Next version goals

Although this stage has been deemed a `v1.0.0`, there are many improvements that would be useful to build towards. 

- User configuration retained between sessions.
- Par the terminal formatting code with the web formatting code so they pull from the same functions.
  - In particular: taking the lessons learned from the web interface in order to remove the TODOs throughout this older function.
- Refactor the duplicated code seen throughout the system to provide a tidier codebase.
- A pagination system for the terminal output, as there is no upper limit or control to how many lines the terminal outputs of the table.