SCENARIOS: reflection
S1  (AC 2) Given the reflection screen
    When the visitor continues without answering
    Then nothing stops them
S2  (AC 3) Given the reflection screen
    When they press Skip
    Then they are on the lobby
S3  (AC 4) Given a visitor who has written a note
    When they copy it and paste elsewhere
    Then the text matches and the screen said it was copied
S4  (AC 4) Given a browser that refuses clipboard access
    When they press Copy
    Then the screen says it did not copy, and the text is still there
S5  (AC 5) Given a visitor who wrote a note and left
    When they finish another session
    Then the earlier note is not shown
