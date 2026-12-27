# Saru for Visual Studio Code

The words of the language are those that `pkg/frontend/lexer.go` and the table `reserved` in `pkg/frontend/parser.go` of [saru](https://github.com/saru-lang/saru) accept. The grammar follows them, and not the documentation.

`from` and `slow` are not reserved, so programs use them as names. The grammar takes them for keywords only where the parser does, which it sees by the words around them.

The site of Saru uses the same grammar, `site/grammars/saru.tmLanguage.json`, and both files stay equal.

## Handbook

Types: none
Stage: development
Facts: publisher `saru-lang`, not registered in the Marketplace yet
Preview: none, because an extension runs in the editor
Exceptions: none
