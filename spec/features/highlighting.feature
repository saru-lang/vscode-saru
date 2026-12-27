Feature: Highlighting a program

  @highlighting/declarations
  Scenario: A declaration shows its name and its types
    Given a file with a function that takes and gives values
    When a person opens it
    Then the name of the function and the types stand out from the names of its parameters

  @highlighting/promises
  Scenario: Promises differ from the steps of the code
    Given a function that promises something of its result
    When a person opens the file
    Then the words that begin a promise have another kind than those that direct the code

  @highlighting/names
  Scenario: A word that is a keyword only in some places is a name in the others
    Given a variable that is called like the word before the source of a view
    When a person opens the file
    Then the variable is shown as a name

  @highlighting/texts
  Scenario: A text shows its escapes and hides what looks like code
    Given a text with a valid escape, an unknown escape and a quote within it
    When a person opens the file
    Then the valid escape stands out
    And the unknown one is marked as wrong
    And the text ends at its own closing quote

  @highlighting/indentation
  Scenario: The line after one that opens a block is indented
    Given a line that opens a block
    When a person begins a new line after it
    Then the new line is one step further in
