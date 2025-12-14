using InteractiveCodeEditor.Api.Models;
using InteractiveCodeEditor.Api.Repositories;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using System.Text.Json;
using System.IO;

namespace InteractiveCodeEditor.Api.Services
{
    public class ChallengeService : IChallengeService
    {
        private readonly IChallengeRepository _repo;
        private static Dictionary<string, Dictionary<string, string>>? _templates;
        
        public ChallengeService(IChallengeRepository repo) { _repo = repo; }
        
        public async Task AddAsync(Challenge c) { await _repo.AddAsync(c); await _repo.SaveChangesAsync(); }
        public async Task<IEnumerable<Challenge>> ListAsync() => await _repo.ListAsync();
        public async Task<Challenge?> GetAsync(Guid id) => await _repo.GetByIdAsync(id);
        
        public async Task<string> GetTemplateAsync(Guid challengeId, string language)
        {
            var challenge = await GetAsync(challengeId);
            if (challenge == null) return GetDefaultTemplate(language);
            
            LoadTemplates();
            
            if (_templates?.ContainsKey(challenge.Title) == true && 
                _templates[challenge.Title].ContainsKey(language))
            {
                return _templates[challenge.Title][language];
            }
            
            return GetDefaultTemplate(language);
        }
        
        private void LoadTemplates()
        {
            if (_templates != null) return;
            
            try
            {
                var jsonPath = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "Data", "ChallengeTemplates.json");
                if (File.Exists(jsonPath))
                {
                    var json = File.ReadAllText(jsonPath);
                    var data = JsonSerializer.Deserialize<JsonElement>(json);
                    _templates = new Dictionary<string, Dictionary<string, string>>();
                    
                    if (data.TryGetProperty("templates", out var templatesElement))
                    {
                        foreach (var problem in templatesElement.EnumerateObject())
                        {
                            var problemTemplates = new Dictionary<string, string>();
                            foreach (var lang in problem.Value.EnumerateObject())
                            {
                                problemTemplates[lang.Name] = lang.Value.GetString() ?? "";
                            }
                            _templates[problem.Name] = problemTemplates;
                        }
                    }
                }
            }
            catch
            {
                _templates = new Dictionary<string, Dictionary<string, string>>();
            }
        }
        
        private string GetDefaultTemplate(string language) => language switch
        {
            "python" => "def solution():\n    # write your code here\n    pass",
            "java" => "class Solution {\n    public void solution() {\n        // write your code here\n    }\n}",
            "javascript" => "function solution() {\n    // write your code here\n}",
            "csharp" => "public class Solution {\n    public void Solution() {\n        // write your code here\n    }\n}",
            "cpp" => "class Solution {\npublic:\n    void solution() {\n        // write your code here\n    }\n};",
            _ => "// write your code here"
        };
    }
}
