SCENARIOS: launch
S1  (AC 1) Given the public address on any browser
    When the visitor opens it
    Then the lobby loads securely
S2  (AC 2) Given the Quest 2 with no cable
    When Dave opens the public address
    Then Dave can enter VR and finish a session
S3  (AC 3) Given a full session on the public address
    When the network log is read
    Then every request went to the app's own address
