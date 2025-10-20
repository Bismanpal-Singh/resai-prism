```markdown
# ResAI Prism

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)](https://github.com/your-org/resai-prism/releases/tag/v1.0.0)
[![Maintenance](https://img.shields.io/badge/Maintained%3F-yes-green.svg)](https://github.com/your-org/resai-prism/graphs/commit-activity)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](https://github.com/your-org/resai-prism/pulls)
[![Total alerts](https://img.shields.io/lgtm/alerts/github/your-org/resai-prism)](https://lgtm.com/projects/g/your-org/resai-prism/alerts/)
[![Language grade: JavaScript](https://img.shields.io/lgtm/grade/javascript/github/your-org/resai-prism)](https://lgtm.com/projects/g/your-org/resai-prism/context:javascript)

ResAI Prism — Refract your code into knowledge. AI-powered documentation generator.

## ✨ Features

- **AI-Powered Documentation:** Automatically generates documentation from your codebase.
- **Customizable Templates:**  Uses Handlebars templates for flexible output formatting.
- **Multi-LLM Support:** Supports Gemini, OpenAI, and DeepSeek LLMs.
- **Configuration:**  Easily configurable via `resai-prism.json`, `resai-prism.yaml`, or `package.json`.
- **API Key Management:**  Securely manages API keys via environment variables or configuration.
- **Project Statistics:** Provides insights into your project's structure and languages used.
- **Automatic README Generation:**  Creates a comprehensive README file to get users started.

## 📦 Installation

```bash
npm install -g resai-prism
# Or
yarn global add resai-prism
```

## 🛠️ Usage

1. **Navigate to your project directory:**

   ```bash
   cd your-project
   ```

2. **Run ResAI Prism:**

   ```bash
   resai-prism
   ```

   This will analyze your project and generate a `README.md` file (and other configured documentation) based on your project's structure and the AI's analysis.

3. **Configure API Keys (Important):**

   ResAI Prism requires an API key for either Gemini, OpenAI, or DeepSeek, depending on your chosen LLM.  You can set this in a few ways:

   *   **Environment Variable:**  The preferred and most secure method.
        *   For Gemini: Set `GEMINI_API_KEY`
        *   For OpenAI: Set `OPENAI_API_KEY`
        *   For DeepSeek: Set `DEEPSEEK_API_KEY`
   *   **Configuration File:**  Add the `apiKey` under the `llm` section in your `resai-prism.json`, `resai-prism.yaml`, or `package.json` file.  **Warning:** Avoid committing API keys to your repository.

    Example `resai-prism.json`:

    ```json
    {
      "llm": {
        "provider": "gemini",
        "apiKey": "YOUR_GEMINI_API_KEY",
        "model": "gemini-1.5-pro"
      },
      "output": {
        "readme": "README.md"
      },
      "analysis": {
        "ignorePatterns": ["node_modules/", "dist/", ".git/"]
      }
    }
    ```

4. **Configure Model (Optional):**

    You can also specify which model to use via the config file. If no model is specified, ResAI Prism will attempt to use a default model based on the chosen provider.  The `check-models.js` script provides a way to test available Gemini models.

5. **Customize Configuration (Optional):**

    Create a `resai-prism.json`, `resai-prism.yaml`, or `.resai-prism.json` file in your project root to customize the behavior of ResAI Prism.  You can configure:

    *   `llm.provider`:  The LLM provider to use (`gemini`, `openai`, or `deepseek`).
    *   `llm.apiKey`:  Your API key (not recommended to store here).
    *   `llm.model`: The LLM model to use (e.g., `gemini-1.5-pro`, `gpt-3.5-turbo`, etc.).
    *   `output.readme`: The path to the generated README file.
    *   `output.docs`: The path to generated API documentation (future feature).
    *   `output.blog`: The path to generated blog posts (future feature).
    *   `analysis.maxFileSize`: The maximum file size to analyze (in bytes).
    *   `analysis.includeContent`: Whether to include file content in the analysis.
    *   `analysis.ignorePatterns`: An array of glob patterns to ignore during analysis.

## ⚙️ Available Scripts

*   `build`: Builds the project.
*   `dev`: Starts the project in development mode.
*   `start`: Starts the project.
*   `test`: Runs the project's tests.

These scripts are defined in the `package.json` file and can be executed using `npm` or `yarn`. For example:

```bash
npm run build
```

## 🧪 Testing Gemini Models

The `check-models.js` script in the project root allows you to test available Gemini models and verify that your API key is working correctly.

1.  **Set your `GEMINI_API_KEY` environment variable.**

2.  **Run the script:**

    ```bash
    node check-models.js
    ```

    The script will attempt to list available models and test a few common model names.

## 📚 API Documentation

ResAI Prism leverages large language models to understand your code and generate documentation.  While it doesn't expose a direct API itself, its core functionality is centered around code analysis and documentation generation. Future versions may include options to expose more granular controls through a programmatic API.

## 🤝 Contributing

Contributions are welcome! Please follow these guidelines:

1.  Fork the repository.
2.  Create a new branch for your feature or bug fix.
3.  Write clear and concise commit messages.
4.  Submit a pull request with a detailed description of your changes.

We adhere to a [Contributor Covenant Code of Conduct](CODE_OF_CONDUCT.md). Please respect it in all interactions.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

*Generated with [ResAI Prism](https://github.com/your-org/resai-prism)*
```