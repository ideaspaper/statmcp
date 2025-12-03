# StatsMCP

A fast-startup MCP (Model Context Protocol) server providing comprehensive statistical analysis tools.

## Features

- **Fast startup** - Sub-100ms startup time using Bun runtime
- **18 statistical tools** covering descriptive, inferential, regression, and time series analysis
- **Type-safe** with Zod validation
- **Well-documented** tool descriptions for LLM consumption

## Installation

### Via Homebrew

```bash
brew tap ideaspaper/tap
brew install statsmcp
```

### From Source

```bash
# Clone the repository
git clone https://github.com/ideaspaper/statsmcp.git
cd statsmcp

# Install Bun if you haven't already
curl -fsSL https://bun.sh/install | bash

# Install dependencies
bun install

# Build the binary
bun run build
# or
make build
```

## Usage

### As MCP Server

Add to your MCP client configuration:

```json
{
  "mcpServers": {
    "statsmcp": {
      "command": "statsmcp"
    }
  }
}
```

Or if installed from source:

```json
{
  "mcpServers": {
    "statsmcp": {
      "command": "/path/to/statsmcp"
    }
  }
}
```

### Development

```bash
# Run in development mode
bun run dev

# Run tests
bun run test

# Run tests once
bun run test:run

# Type check
bun run typecheck

# Build binary
make build

# Test startup time
make benchmark
```

## Available Tools

### Descriptive Statistics (3 tools)

| Tool                 | Description                                                                                             |
| -------------------- | ------------------------------------------------------------------------------------------------------- |
| `stats_summary`      | Comprehensive descriptive statistics (mean, median, mode, std, variance, quartiles, skewness, kurtosis) |
| `stats_percentiles`  | Calculate specific percentiles                                                                          |
| `stats_distribution` | Distribution analysis with normality test and histogram                                                 |

### Inferential Statistics (6 tools)

| Tool                 | Description                                |
| -------------------- | ------------------------------------------ |
| `stats_ttest_one`    | One-sample t-test                          |
| `stats_ttest_two`    | Two-sample independent t-test (Welch's)    |
| `stats_ttest_paired` | Paired t-test                              |
| `stats_anova`        | One-way ANOVA                              |
| `stats_chi_square`   | Chi-square goodness of fit test            |
| `stats_correlation`  | Pearson correlation with significance test |

### Regression (4 tools)

| Tool                    | Description                         |
| ----------------------- | ----------------------------------- |
| `regression_linear`     | Simple linear regression            |
| `regression_multiple`   | Multiple linear regression          |
| `regression_polynomial` | Polynomial regression (degree 1-10) |
| `regression_logistic`   | Binary logistic regression          |

### Time Series (5 tools)

| Tool           | Description                             |
| -------------- | --------------------------------------- |
| `ts_acf`       | Autocorrelation function                |
| `ts_pacf`      | Partial autocorrelation function        |
| `ts_decompose` | Seasonal decomposition                  |
| `ts_arima`     | ARIMA forecasting                       |
| `ts_sarimax`   | Seasonal ARIMA with exogenous variables |

## Example Usage

Once connected to an MCP client, you can use the tools like:

```
Calculate summary statistics for [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
```

The server will return:

```json
{
  "count": 10,
  "mean": 5.5,
  "median": 5.5,
  "mode": [1],
  "std": 2.8723,
  "variance": 8.25,
  "min": 1,
  "max": 10,
  "range": 9,
  "q1": 3,
  "q2": 5.5,
  "q3": 8,
  "iqr": 5,
  "skewness": 0,
  "kurtosis": -1.2242
}
```

## Tech Stack

- **Runtime**: Bun
- **Language**: TypeScript
- **MCP SDK**: @modelcontextprotocol/sdk
- **Validation**: Zod
- **Statistics**: simple-statistics, jstat
- **Regression**: ml-matrix, ml-regression-multivariate-linear
- **Time Series**: arima
- **Testing**: Vitest

## Releasing

To create a new release:

```bash
# Create and push a tag
make release-tag VERSION=v1.0.0
```

This will trigger the GitHub Actions workflow to:

1. Build binaries for Linux (amd64) and macOS (amd64, arm64)
2. Create a GitHub release with the binaries
3. Update the Homebrew formula automatically

## License

MIT
