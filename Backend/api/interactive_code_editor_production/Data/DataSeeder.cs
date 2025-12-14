using InteractiveCodeEditor.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace InteractiveCodeEditor.Api.Data;

public static class DataSeeder
{
    public static async Task SeedAsync(IServiceProvider services)
    {
        using var scope = services.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();

        await context.Database.MigrateAsync();

        var adminId = Guid.Parse("1A2B3C4D-5E6F-4A3B-8C9D-1234567890AB");
        if (!await context.Users.AnyAsync(u => u.Role == "Admin"))
        {
            context.Users.Add(new User
            {
                Id = adminId,
                Username = "admin",
                Email = "admin@example.com",
                PasswordHash = "admin123",
                Role = "Admin",
                XP = 7500,
                Level = 12
            });
        }

        var demoUserId = Guid.Parse("2C3D4E5F-6A7B-4C5D-9E0F-ABCDEF123456");
        if (!await context.Users.AnyAsync(u => u.Username == "demo_user"))
        {
            context.Users.Add(new User
            {
                Id = demoUserId,
                Username = "demo_user",
                Email = "demo@example.com",
                PasswordHash = "demo123",
                Role = "User",
                XP = 1250,
                Level = 4
            });
        }

        if (!await context.Challenges.AnyAsync())
        {
            var twoSumId = Guid.Parse("11111111-2222-3333-4444-555555555555");
            var palindromeId = Guid.Parse("66666666-7777-8888-9999-AAAAAAAAAAAA");
            var fizzBuzzId = Guid.Parse("BBBBBBBB-CCCC-DDDD-EEEE-FFFFFFFFFFFF");

            context.Challenges.AddRange(
                new Challenge
                {
                    Id = twoSumId,
                    Title = "Two Sum",
                    Description = "Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.",
                    Difficulty = "Easy",
                    StarterCode = "def two_sum(nums, target):\n    # write your code here\n    return []",
                    Tags = "array,two-pointers",
                    TestCases = new List<ChallengeTestCase>
                    {
                        new ChallengeTestCase{ Id = Guid.Parse("AAAAAAA1-BBBB-CCCC-DDDD-EEEEEEEEEEE1"), ChallengeId = twoSumId, Input = "{\"nums\":[2,7,11,15],\"target\":9}", ExpectedOutput = "[0,1]" },
                        new ChallengeTestCase{ Id = Guid.Parse("AAAAAAA2-BBBB-CCCC-DDDD-EEEEEEEEEEE2"), ChallengeId = twoSumId, Input = "{\"nums\":[3,2,4],\"target\":6}", ExpectedOutput = "[1,2]" },
                        new ChallengeTestCase{ Id = Guid.Parse("AAAAAAA3-BBBB-CCCC-DDDD-EEEEEEEEEEE3"), ChallengeId = twoSumId, Input = "{\"nums\":[3,3],\"target\":6}", ExpectedOutput = "[0,1]" }
                    }
                },
                new Challenge
                {
                    Id = palindromeId,
                    Title = "Valid Palindrome",
                    Description = "Determine if a string is a palindrome, considering only alphanumeric characters and ignoring cases.",
                    Difficulty = "Medium",
                    StarterCode = "def is_palindrome(s: str) -> bool:\n    # write your code here\n    return False",
                    Tags = "string,sliding-window",
                    TestCases = new List<ChallengeTestCase>
                    {
                        new ChallengeTestCase{ Id = Guid.Parse("BBBBBBB1-CCCC-DDDD-EEEE-FFFFFFFFFFF1"), ChallengeId = palindromeId, Input = "\"A man, a plan, a canal: Panama\"", ExpectedOutput = "true" },
                        new ChallengeTestCase{ Id = Guid.Parse("BBBBBBB2-CCCC-DDDD-EEEE-FFFFFFFFFFF2"), ChallengeId = palindromeId, Input = "\"race a car\"", ExpectedOutput = "false" },
                        new ChallengeTestCase{ Id = Guid.Parse("BBBBBBB3-CCCC-DDDD-EEEE-FFFFFFFFFFF3"), ChallengeId = palindromeId, Input = "\" \"", ExpectedOutput = "true" }
                    }
                },
                new Challenge
                {
                    Id = fizzBuzzId,
                    Title = "Fizz Buzz",
                    Description = "Write a program that outputs a string representation of numbers from 1 to n with classic FizzBuzz rules.",
                    Difficulty = "Easy",
                    StarterCode = "def fizz_buzz(n: int):\n    # write your code here\n    return []",
                    Tags = "math,simulation",
                    TestCases = new List<ChallengeTestCase>
                    {
                        new ChallengeTestCase{ Id = Guid.Parse("CCCCCCC1-DDDD-EEEE-FFFF-111111111111"), ChallengeId = fizzBuzzId, Input = "3", ExpectedOutput = "[\"1\",\"2\",\"Fizz\"]" },
                        new ChallengeTestCase{ Id = Guid.Parse("CCCCCCC2-DDDD-EEEE-FFFF-222222222222"), ChallengeId = fizzBuzzId, Input = "5", ExpectedOutput = "[\"1\",\"2\",\"Fizz\",\"4\",\"Buzz\"]" },
                        new ChallengeTestCase{ Id = Guid.Parse("CCCCCCC3-DDDD-EEEE-FFFF-333333333333"), ChallengeId = fizzBuzzId, Input = "15", ExpectedOutput = "[\"1\",\"2\",\"Fizz\",\"4\",\"Buzz\",\"Fizz\",\"7\",\"8\",\"Fizz\",\"Buzz\",\"11\",\"Fizz\",\"13\",\"14\",\"FizzBuzz\"]" }
                    }
                }
            );
        }

        await context.SaveChangesAsync();
    }
}
