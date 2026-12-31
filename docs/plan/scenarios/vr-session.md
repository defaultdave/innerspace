SCENARIOS: vr-session
S1  (AC 1) Given a desktop browser without VR support
    When the visitor opens the lobby
    Then Enter VR is not offered as working, a short message says why, and Start Preview works
S2  (AC 4) Given a visitor who presses Enter VR and refuses the browser prompt
    When they return to the page
    Then no time has passed, a message explains, and they can start a preview
S3  (AC 5) Given a seated person in VR who has read no instructions
    When they want to pause
    Then they find the panel and pause with a controller
S4  (AC 5) Given a person in VR with the panel open
    When they turn their head
    Then the panel stays where it was
S5  (AC 7) Given a running VR session
    When the headset is taken off for a minute and put back on
    Then the session is paused at the same remaining time and waits for them
S6  (AC 8) Given a running VR session
    When they leave with the headset's own menu
    Then the lobby works and a new session can be started
