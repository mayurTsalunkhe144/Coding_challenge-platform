// CHANGES NEEDED IN ChallengeDetailsPage.tsx:
// 
// 1. Line ~85-100: Replace groupedSolutions useMemo with:
//
//  const groupedSolutions = useMemo(() => {
//    if (!communitySolutions) return [];
//    
//    const grouped = communitySolutions.reduce((acc: any, solution: any) => {
//      const userId = solution.userId;
//      if (!acc[userId]) {
//        acc[userId] = {
//          userId,
//          username: solution.userName || 'Anonymous',
//          profileImage: solution.profileImage || null,
//          solutions: []
//        };
//      }
//      acc[userId].solutions.push(solution);
//      return acc;
//    }, {});
//    
//    return Object.values(grouped);
//  }, [communitySolutions]);
//
// 2. Line ~1050: Replace navigation button with:
//
//  <button
//    onClick={() => navigate(`/user/${userGroup.userId}`)}
//    className="font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 underline"
//  >
//    {userGroup.username}
//  </button>
//
// 3. Line ~1100: Replace Avatar src with:
//
//  <Avatar 
//    src={selectedSolution.profileImage} 
//    alt={selectedSolution.userName || 'Anonymous'} 
//    size="lg" 
//    className="ring-4 ring-emerald-200 dark:ring-emerald-700/50" 
//  />
//
// 4. Line ~1110: Replace username display with:
//
//  <h3 className="text-xl font-bold text-emerald-800 dark:text-emerald-200">
//    {selectedSolution.userId === user?.id ? 'Your Solution' : 
//     (selectedSolution.userName || 'Anonymous Developer')}
//  </h3>
