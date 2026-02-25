-- Add test cases for challenges without them
INSERT INTO ChallengeTestCases (Id, ChallengeId, Input, ExpectedOutput, IsHidden)
SELECT 
    NEWID(),
    c.Id,
    'test_input',
    'test_output',
    0
FROM Challenges c
WHERE NOT EXISTS (
    SELECT 1 FROM ChallengeTestCases tc WHERE tc.ChallengeId = c.Id
);

-- Verify
SELECT c.Title, COUNT(tc.Id) as TestCaseCount
FROM Challenges c
LEFT JOIN ChallengeTestCases tc ON c.Id = tc.ChallengeId
GROUP BY c.Id, c.Title
ORDER BY c.Title;
