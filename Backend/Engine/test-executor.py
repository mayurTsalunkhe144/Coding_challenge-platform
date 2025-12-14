#!/usr/bin/env python3
"""
Simple test script to verify the code executor is working
"""
import requests
import json

BASE_URL = "http://localhost:8000"

def test_health():
    """Test health endpoint"""
    try:
        response = requests.get(f"{BASE_URL}/")
        print(f"Health check: {response.status_code} - {response.json()}")
        return response.status_code == 200
    except Exception as e:
        print(f"Health check failed: {e}")
        return False

def test_python_execution():
    """Test Python code execution"""
    payload = {
        "language": "python",
        "code": "print('Hello, World!')",
        "tests": [{"input": "", "expected": "Hello, World!"}]
    }
    
    try:
        response = requests.post(f"{BASE_URL}/run", json=payload)
        result = response.json()
        print(f"Python test: {response.status_code}")
        if result.get('results'):
            output = result['results'][0].get('stdout', '')
            print(f"Output: {output}")
            return result['results'][0].get('passed', False)
        return False
    except Exception as e:
        print(f"Python test failed: {e}")
        return False

def test_testcases():
    """Test with test cases"""
    payload = {
        "language": "python",
        "code": "x = int(input())\nprint(x * 2)",
        "tests": [
            {"input": "5", "expected": "10"},
            {"input": "3", "expected": "6"}
        ]
    }
    
    try:
        response = requests.post(f"{BASE_URL}/run", json=payload)
        result = response.json()
        print(f"Test cases: {response.status_code}")
        if result.get('results'):
            for i, test_result in enumerate(result['results']):
                print(f"  Test {i+1}: {'PASS' if test_result['passed'] else 'FAIL'}")
            return all(r['passed'] for r in result['results'])
        return False
    except Exception as e:
        print(f"Test cases failed: {e}")
        return False

if __name__ == "__main__":
    print("Testing Code Executor...")
    print("=" * 40)
    
    tests = [
        ("Health Check", test_health),
        ("Python Execution", test_python_execution),
        ("Test Cases", test_testcases)
    ]
    
    passed = 0
    for name, test_func in tests:
        print(f"\n{name}:")
        if test_func():
            print("✓ PASSED")
            passed += 1
        else:
            print("✗ FAILED")
    
    print(f"\n{passed}/{len(tests)} tests passed")