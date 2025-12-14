using System.Text.Json;
using System.Linq;

namespace InteractiveCodeEditor.Api.Services
{
    public interface ITemplateService
    {
        string GetTemplate(string challengeId, string language);
        void AddTemplate(string challengeId, string title, Dictionary<string, string> templates);
    }

    public class TemplateService : ITemplateService
    {
        private readonly string _templateFilePath;
        private Dictionary<string, ChallengeTemplate>? _templates;

        public TemplateService(IWebHostEnvironment env)
        {
            _templateFilePath = Path.Combine(env.ContentRootPath, "Data", "ChallengeTemplates.json");
        }

        private Dictionary<string, ChallengeTemplate> LoadTemplates()
        {
            if (_templates != null) return _templates;

            try
            {
                if (!File.Exists(_templateFilePath))
                {
                    _templates = new Dictionary<string, ChallengeTemplate>();
                    return _templates;
                }

                var json = File.ReadAllText(_templateFilePath);
                _templates = JsonSerializer.Deserialize<Dictionary<string, ChallengeTemplate>>(json) 
                           ?? new Dictionary<string, ChallengeTemplate>();
                return _templates;
            }
            catch
            {
                _templates = new Dictionary<string, ChallengeTemplate>();
                return _templates;
            }
        }

        public string GetTemplate(string challengeId, string language)
        {
            var templates = LoadTemplates();
            var lang = language.ToLowerInvariant();

            Console.WriteLine($"[TemplateService] Looking for challengeId: {challengeId}, language: {lang}");
            Console.WriteLine($"[TemplateService] Available templates: {string.Join(", ", templates.Keys)}");
            Console.WriteLine($"[TemplateService] Template file path: {_templateFilePath}");
            Console.WriteLine($"[TemplateService] File exists: {File.Exists(_templateFilePath)}");

            // Try exact match first
            if (templates.TryGetValue(challengeId, out var challenge))
            {
                Console.WriteLine($"[TemplateService] Found exact match for {challengeId}");
                Console.WriteLine($"[TemplateService] Available languages: {string.Join(", ", challenge.Templates.Keys)}");
                if (challenge.Templates.TryGetValue(lang, out var template))
                {
                    Console.WriteLine($"[TemplateService] Found template for {lang}: {template.Substring(0, Math.Min(50, template.Length))}");
                    return template;
                }
            }

            // Try case-insensitive match
            var caseInsensitiveMatch = templates.FirstOrDefault(kvp => 
                string.Equals(kvp.Key, challengeId, StringComparison.OrdinalIgnoreCase));
            
            if (caseInsensitiveMatch.Value != null)
            {
                Console.WriteLine($"[TemplateService] Found case-insensitive match for {challengeId}");
                if (caseInsensitiveMatch.Value.Templates.TryGetValue(lang, out var template))
                {
                    Console.WriteLine($"[TemplateService] Found template for {lang}: {template.Substring(0, Math.Min(50, template.Length))}");
                    return template;
                }
            }

            Console.WriteLine($"[TemplateService] No template found for {challengeId}, {lang}");
            return string.Empty;
        }

        public void AddTemplate(string challengeId, string title, Dictionary<string, string> templates)
        {
            var allTemplates = LoadTemplates();

            allTemplates[challengeId] = new ChallengeTemplate
            {
                Title = title,
                Templates = templates.ToDictionary(
                    kvp => kvp.Key.ToLowerInvariant(), 
                    kvp => kvp.Value
                )
            };

            var json = JsonSerializer.Serialize(allTemplates, new JsonSerializerOptions 
            { 
                WriteIndented = true 
            });
            
            Directory.CreateDirectory(Path.GetDirectoryName(_templateFilePath)!);
            File.WriteAllText(_templateFilePath, json);
            
            _templates = allTemplates; // Update cache
        }
    }

    public class ChallengeTemplate
    {
        public string Title { get; set; } = string.Empty;
        public Dictionary<string, string> Templates { get; set; } = new();
    }
}