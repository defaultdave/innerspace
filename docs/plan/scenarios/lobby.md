SCENARIOS: lobby
S1  (AC 1) Given a visitor on the lobby
    When they look at the world choices
    Then each has a name, a short intention and a picture
S2  (AC 3) Given a visitor who has chosen a world
    When they press Start Preview and dismiss the notice without accepting
    Then no session starts and they are back on the lobby with their choices kept
S3  (AC 4) Given a running 3-minute preview
    When they pause, wait a minute and resume
    Then the remaining time carries on from where it stopped
S4  (AC 5) Given a running preview
    When they end it early
    Then they return to the lobby and nothing says the session was completed
S5  (AC 5) Given a 3-minute preview left alone
    When the time runs out
    Then a calm completion message appears once, with a way back
S6  (AC 7) Given a visitor using only a keyboard
    When they choose a world, accept the notice, pause and end
    Then every step works and the focused control is always visible
S7  (AC 8) Given a phone 360 px wide
    When they scroll the lobby
    Then nothing is cut off or scrolls sideways
