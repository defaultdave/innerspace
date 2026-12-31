SCENARIOS: audio
S1  (AC 1) Given a first visit
    When the visitor starts a session without touching sound
    Then there is silence
S2  (AC 2) Given a session with sound on
    When the visitor mutes and unmutes
    Then sound fades out and back at the same volume
S3  (AC 3) Given a session with sound on
    When the visitor switches to another browser tab
    Then sound stops
S4  (AC 3) Given a session with sound on
    When it finishes
    Then no sound continues on the completion message
S5  (AC 4) Given a browser that blocks audio
    When the visitor starts a session with sound on
    Then the session runs and a message says sound is unavailable
S6  (AC 6) Given a visitor who has run three sessions with sound
    When they start a fourth
    Then the sound is no louder or doubled
