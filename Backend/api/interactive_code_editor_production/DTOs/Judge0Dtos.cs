using System.Text.Json.Serialization;

namespace InteractiveCodeEditor.Api.DTOs
{
    public class Judge0Request
    {
        [JsonPropertyName("source_code")]
        public string SourceCode { get; set; } = string.Empty;

        [JsonPropertyName("language_id")]
        public int LanguageId { get; set; }

        [JsonPropertyName("stdin")]
        public string Stdin { get; set; } = string.Empty;
    }

    public class Judge0Response
    {
        [JsonPropertyName("stdout")]
        public string? Stdout { get; set; }

        [JsonPropertyName("stderr")]
        public string? Stderr { get; set; }

        [JsonPropertyName("compile_output")]
        public string? CompileOutput { get; set; }

        [JsonPropertyName("message")]
        public string? Message { get; set; }

        [JsonPropertyName("time")]
        public double? Time { get; set; }

        [JsonPropertyName("status_id")]
        public int StatusId { get; set; }
    }
}