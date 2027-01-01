# Jest-Ratchet

[![Maintainability](https://api.codeclimate.com/v1/badges/dcf0bf468746ec3dc221/maintainability)](https://codeclimate.com/github/markis/jest-ratchet/maintainability)
[![check](https://github.com/markis/jest-ratchet/actions/workflows/check.yml/badge.svg)](https://github.com/markis/jest-ratchet/actions/workflows/check.yml)
[![jest 27 | 28 | 29 | 30](https://img.shields.io/github/actions/workflow/status/markis/jest-ratchet/compat.yml?branch=master&label=jest%2027%20%7C%2028%20%7C%2029%20%7C%2030)](https://github.com/markis/jest-ratchet/actions/workflows/compat.yml)
[![Known Vulnerabilities](https://snyk.io/test/github/markis/jest-ratchet/badge.svg?targetFile=package.json)](https://snyk.io/test/github/markis/jest-ratchet?targetFile=package.json)


Ratchet up code coverage - keep test coverage going only one direction -- up

Jest-Ratchet is a coverage watcher for Jest. Everytime a new level of coverage is reached Jest-Ratchet will automatically update the coverageThreshold.

Tested with Jest 27, 28, 29 and 30 on Node 20, 22, 24 and 26.

### Installation

npm

```bash
npm install jest-ratchet --dev
```

yarn

```bash
yarn add jest-ratchet --dev
```

### Jest Settings

Add `jest-ratchet` to the `reporters` section. And also ensure that `collectCoverage` is enabled and `json-summary` is added to the `coverageReporters`.

```json
{
  "collectCoverage": true,
  "coverageReporters": ["json", "lcov", "text", "clover", "json-summary"],
  "reporters": ["default", "jest-ratchet"]
}
```

### Optional Settings

By default, Jest-Ratchet is aggressive with updating coverage thresholds. Every time your coverage ticks up by 0.01%, the coverageThreshold is updated. There are a couple of options dampen this behavior.

- tolerance (number): keeps the threshold below the measured coverage, allowing wiggle room. default: 0 tolerance
- roundDown (boolean): round down to the nearest integer. default: false
- timeout (number): the number of milliseconds to wait for to the Jest coverage json summary. default: wait indefinitely

Here's how to pass configuration to Jest-Ratchet, per the [Jest documentation](https://jestjs.io/docs/en/configuration.html#reporters-array-modulename-modulename-options)

```json
{
  "collectCoverage": true,
  "coverageReporters": ["json", "lcov", "text", "clover", "json-summary"],
  "reporters": [
    "default",
    [
      "jest-ratchet",
      { "tolerance": 2, "roundDown": true, "timeout": 5000 }
    ]
  ]
}
```

### Development

`mise install` sets up the Node and hk versions pinned in `.config/mise.toml`. Then run
`npm ci` and `hk check --all`, which runs tslint, tsc and jest (with the 100% coverage
threshold), then builds `index.js` and runs it as a reporter in a real Jest project
(`e2e/run.js`): the same checks CI runs. `JEST_VERSION=29 node e2e/run.js` tries another Jest. `hk install` adds a pre-commit hook for the linters.
