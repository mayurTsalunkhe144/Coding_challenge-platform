// This is a temporary fix file - copy the groupedSolutions useMemo section
// The issue is that the API returns Username and ProfileImage at the top level
// not nested under user object

const groupedSolutions = useMemo(() => {
  if (!communitySolutions) return [];
  
  const grouped = communitySolutions.reduce((acc: any, solution: any) => {
    const userId = solution.userId;
    if (!acc[userId]) {
      acc[userId] = {
        userId,
        username: solution.username || solution.user?.username || 'Anonymous',
        profileImage: solution.profileImage || solution.user?.profileImage || null,
        solutions: []
      };
    }
    acc[userId].solutions.push(solution);
    return acc;
  }, {});
  
  return Object.values(grouped);
}, [communitySolutions]);
