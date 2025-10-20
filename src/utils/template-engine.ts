import Handlebars from 'handlebars';

export function createReadmeTemplate(): HandlebarsTemplateDelegate {
  const template = `# {{title}}

{{description}}

## 🚀 Features

{{#each features}}
- {{this}}
{{/each}}

## 📦 Installation

\`\`\`bash
{{installation}}
\`\`\`

## 🛠️ Usage

{{usage}}

## 📚 API Documentation

{{apiDocs}}

## 🤝 Contributing

{{contributing}}

## 📄 License

{{license}}

---

*Generated with [ResAI Prism](https://github.com/your-org/resai-prism)*`;

  return Handlebars.compile(template);
}

export function registerHelpers(): void {
  // Register any custom Handlebars helpers here
  Handlebars.registerHelper('formatDate', (date: Date) => {
    return new Date(date).toLocaleDateString();
  });
  
  Handlebars.registerHelper('capitalize', (str: string) => {
    return str.charAt(0).toUpperCase() + str.slice(1);
  });
}
