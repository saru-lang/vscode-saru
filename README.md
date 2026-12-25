# Saru for Visual Studio Code

Highlights [Saru](https://github.com/saru-lang/saru), the language whose programs are proved to keep their promises. Files that end in `.sa` get colors, indentation after a line that opens a block, and folding.

## Install

It is not in the Marketplace yet. Build it and install the file, which needs Node.js:

```sh
npm ci
npm run package -- -o saru.vsix
code --install-extension saru.vsix
```

## The grammar

[`syntaxes/saru.tmLanguage.json`](syntaxes/saru.tmLanguage.json) is a TextMate grammar, so other editors that read such grammars can use it too. GitHub takes its colors from grammars of this kind, through [Linguist](https://github.com/github-linguist/linguist), once a language is used widely enough. Linguist runs the patterns with PCRE and Visual Studio Code with Oniguruma, so a pattern has to mean the same in both.

## License

[Apache 2.0](LICENSE)
