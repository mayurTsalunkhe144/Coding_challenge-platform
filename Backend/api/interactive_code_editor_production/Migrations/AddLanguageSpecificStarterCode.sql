-- Add language-specific starter code columns to Challenges table
ALTER TABLE Challenges ADD 
    StarterCodePython NVARCHAR(MAX),
    StarterCodeJava NVARCHAR(MAX),
    StarterCodeJavaScript NVARCHAR(MAX),
    StarterCodeCSharp NVARCHAR(MAX),
    StarterCodeCpp NVARCHAR(MAX),
    StarterCodeGo NVARCHAR(MAX),
    StarterCodeC NVARCHAR(MAX);

-- Update existing challenges with language-specific templates

-- Two Sum challenge
UPDATE Challenges SET
    StarterCodePython = 'def two_sum(nums, target):
    # Given an array of integers nums and an integer target,
    # return indices of the two numbers such that they add up to target.
    return []',
    StarterCodeJava = 'public int[] twoSum(int[] nums, int target) {
    // Given an array of integers nums and an integer target,
    // return indices of the two numbers such that they add up to target.
    return new int[]{};
}',
    StarterCodeJavaScript = 'function twoSum(nums, target) {
    // Given an array of integers nums and an integer target,
    // return indices of the two numbers such that they add up to target.
    return [];
}',
    StarterCodeCSharp = 'public int[] TwoSum(int[] nums, int target) {
    // Given an array of integers nums and an integer target,
    // return indices of the two numbers such that they add up to target.
    return new int[] {};
}',
    StarterCodeCpp = '#include <vector>
#include <unordered_map>
using namespace std;

vector<int> twoSum(vector<int>& nums, int target) {
    // Given an array of integers nums and an integer target,
    // return indices of the two numbers such that they add up to target.
    return {};
}',
    StarterCodeGo = 'func twoSum(nums []int, target int) []int {
    // Given an array of integers nums and an integer target,
    // return indices of the two numbers such that they add up to target.
    return []int{}
}',
    StarterCodeC = '#include <stdio.h>
#include <stdlib.h>

int* twoSum(int* nums, int numsSize, int target, int* returnSize) {
    // Given an array of integers nums and an integer target,
    // return indices of the two numbers such that they add up to target.
    *returnSize = 2;
    int* result = (int*)malloc(2 * sizeof(int));
    return result;
}'
WHERE Id = '11111111-2222-3333-4444-555555555555';

-- Valid Palindrome challenge
UPDATE Challenges SET
    StarterCodePython = 'def is_palindrome(s):
    # Determine if a string is a palindrome, considering only 
    # alphanumeric characters and ignoring cases.
    return False',
    StarterCodeJava = 'public boolean isPalindrome(String s) {
    // Determine if a string is a palindrome, considering only 
    // alphanumeric characters and ignoring cases.
    return false;
}',
    StarterCodeJavaScript = 'function isPalindrome(s) {
    // Determine if a string is a palindrome, considering only 
    // alphanumeric characters and ignoring cases.
    return false;
}',
    StarterCodeCSharp = 'public bool IsPalindrome(string s) {
    // Determine if a string is a palindrome, considering only 
    // alphanumeric characters and ignoring cases.
    return false;
}',
    StarterCodeCpp = '#include <string>
#include <algorithm>
using namespace std;

bool isPalindrome(string s) {
    // Determine if a string is a palindrome, considering only 
    // alphanumeric characters and ignoring cases.
    return false;
}',
    StarterCodeGo = 'func isPalindrome(s string) bool {
    // Determine if a string is a palindrome, considering only 
    // alphanumeric characters and ignoring cases.
    return false
}',
    StarterCodeC = '#include <stdio.h>
#include <stdbool.h>
#include <string.h>
#include <ctype.h>

bool isPalindrome(char* s) {
    // Determine if a string is a palindrome, considering only 
    // alphanumeric characters and ignoring cases.
    return false;
}'
WHERE Id = '66666666-7777-8888-9999-AAAAAAAAAAAA';

-- Fizz Buzz challenge
UPDATE Challenges SET
    StarterCodePython = 'def fizz_buzz(n):
    # Write a program that outputs a string representation of numbers 
    # from 1 to n with classic FizzBuzz rules.
    return []',
    StarterCodeJava = 'public List<String> fizzBuzz(int n) {
    // Write a program that outputs a string representation of numbers 
    // from 1 to n with classic FizzBuzz rules.
    return new ArrayList<>();
}',
    StarterCodeJavaScript = 'function fizzBuzz(n) {
    // Write a program that outputs a string representation of numbers 
    // from 1 to n with classic FizzBuzz rules.
    return [];
}',
    StarterCodeCSharp = 'public IList<string> FizzBuzz(int n) {
    // Write a program that outputs a string representation of numbers 
    // from 1 to n with classic FizzBuzz rules.
    return new List<string>();
}',
    StarterCodeCpp = '#include <vector>
#include <string>
using namespace std;

vector<string> fizzBuzz(int n) {
    // Write a program that outputs a string representation of numbers 
    // from 1 to n with classic FizzBuzz rules.
    return {};
}',
    StarterCodeGo = 'func fizzBuzz(n int) []string {
    // Write a program that outputs a string representation of numbers 
    // from 1 to n with classic FizzBuzz rules.
    return []string{}
}',
    StarterCodeC = '#include <stdio.h>
#include <stdlib.h>
#include <string.h>

char** fizzBuzz(int n, int* returnSize) {
    // Write a program that outputs a string representation of numbers 
    // from 1 to n with classic FizzBuzz rules.
    *returnSize = n;
    char** result = (char**)malloc(n * sizeof(char*));
    return result;
}'
WHERE Id = 'BBBBBBBB-CCCC-DDDD-EEEE-FFFFFFFFFFFF';