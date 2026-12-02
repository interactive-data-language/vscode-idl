# Testing IDL and ENVI Code

::: warning Preview
Testing and the related agent skills are a preview feature. They work, but we are still refining them. Please share feedback and issues on [GitHub](https://github.com/interactive-data-language/vscode-idl).
:::

The IDL Test Framework is a modern testing framework for IDL, inspired by test frameworks from the JavaScript/TypeScript world. It has two parts:

- **The test framework** (`IDLTestFramework()`) is what you use to write tests
- **The test runner** (`IDLTestRunner()`) finds your tests, executes them, and summarizes the results

With them you can:

- Automate unit tests for IDL, ENVI, or IDL + ENVI code with a simple pass/fail result
- Write tests that describe themselves, so test names say what the code should do
- Generate logs that show what passed and failed, with line numbers for errors
- Collect code coverage and IDL profiler statistics with a single configuration option

## Why does the extension include this?

We want agents to write the best code possible, and that includes creating and running tests. When IDL Agent has a way to check its own work, it can find and fix problems before you ever see the code.

Tests are just as useful when you write code yourself, so everything here works with or without an agent.

## What You Get

| Page                                    | Description                                                                              |
| --------------------------------------- | ---------------------------------------------------------------------------------------- |
| [Setup](./setup)                        | Create `idlpackage.json`, `idlformat.json`, and `idltest.json` with commands or an agent |
| [Writing tests](./writing-tests)        | Spec files, suites, and expectations                                                     |
| [Running tests](./running-tests)        | Run one test or the whole suite, read the output, and create reports                     |
| [Configuration](./configuration)        | Everything you can control from `idltest.json`                                           |
| [Formatting](/code-comments/formatting) | Auto-indent and style tests just like PRO code when using our formatter                  |
| [API reference](./api/class/)           | Generated docs for the test framework and runner classes and routines                                     |

## Quick Example

Next to `my_routine.pro`, create `my_routine.spec.pro`:

```idl
compile_opt idl2

f = IDLTestFramework()

  suite = f.suite('my_routine')

    it = suite.test('runs without errors')
      (it.expects('my_routine')).toRunProcedure

end
```

Compile and run the file. When everything passes nothing is printed, and a failure shows the expectation, the code around it, and a link to the line. See [Writing tests](./writing-tests#reading-the-output) for an example and how to see all output.

## Get Help from an Agent

IDL Agent includes skills that know how to set up, write, and run tests. Try asking:

- "Set up this folder as an IDL package with tests"
- "Write tests for `my_routine`"
- "Run the tests and tell me why they fail"

Learn more about the skills in [Setup](./setup#option-2-ask-an-agent).
