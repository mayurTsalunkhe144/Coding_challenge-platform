SELECT c.Id, c.Title, COUNT(tc.Id) as TestCaseCount
FROM Challenges c
LEFT JOIN ChallengeTestCases tc ON c.Id = tc.ChallengeId
GROUP BY c.Id, c.Title
ORDER BY c.Title;
