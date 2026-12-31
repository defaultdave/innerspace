SCENARIOS: settings-intention
S1  (AC 1) Given a visitor who chose 10 minutes and Still
    When they reload
    Then both are still chosen
S2  (AC 2) Given a visitor with changed settings
    When they reset and reload
    Then 5 minutes, Gentle and sound off are shown
S3  (AC 4) Given the intention field
    When they paste 200 characters
    Then no more than 120 are kept
S4  (AC 5) Given a visitor who typed an intention
    When they reload
    Then the field is empty
