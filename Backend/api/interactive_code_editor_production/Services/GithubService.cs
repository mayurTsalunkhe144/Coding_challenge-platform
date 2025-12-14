using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using System;
using System.Net.Http;
using System.Net.Http.Headers;
using System.Text.Json;
using System.Threading.Tasks;

namespace InteractiveCodeEditor.Api.Services
{
    public class GithubService : IGithubService, IGithubServiceInternal
    {
        private readonly HttpClient _http;
        private readonly ILogger<GithubService> _logger;
        private readonly IConfiguration _config;

        public GithubService(HttpClient http, IConfiguration config, ILogger<GithubService> logger)
        {
            _http = http; _config = config; _logger = logger;
            _http.DefaultRequestHeaders.UserAgent.Clear();
            _http.DefaultRequestHeaders.UserAgent.Add(new ProductInfoHeaderValue("InteractiveCodeEditor", "1.0"));
        }

        public async Task<string?> ExchangeCodeForTokenAsync(string code)
        {
            try
            {
                var clientId = _config["GitHub:ClientId"];
                var clientSecret = _config["GitHub:ClientSecret"];
                if (string.IsNullOrEmpty(clientId) || string.IsNullOrEmpty(clientSecret))
                {
                    _logger.LogWarning("GitHub client id/secret not configured");
                    return null;
                }

                var req = new HttpRequestMessage(HttpMethod.Post, "https://github.com/login/oauth/access_token");
                var body = new { client_id = clientId, client_secret = clientSecret, code = code };
                req.Content = JsonContent.Create(body);
                req.Headers.Accept.Add(new MediaTypeWithQualityHeaderValue("application/json"));

                var resp = await _http.SendAsync(req);
                if (!resp.IsSuccessStatusCode) { _logger.LogWarning("GitHub token endpoint returned {Status}", resp.StatusCode); return null; }
                var doc = JsonDocument.Parse(await resp.Content.ReadAsStringAsync());
                if (doc.RootElement.TryGetProperty("access_token", out var at)) return at.GetString();
                return null;
            }
            catch (Exception ex) { _logger.LogError(ex, "ExchangeCodeForTokenAsync failed"); return null; }
        }

        public async Task<(string login, long id)?> GetUserInfoAsync(string token)
        {
            try
            {
                var req = new HttpRequestMessage(HttpMethod.Get, "https://api.github.com/user");
                req.Headers.Authorization = new AuthenticationHeaderValue("token", token);
                var resp = await _http.SendAsync(req);
                if (!resp.IsSuccessStatusCode) return null;
                var doc = JsonDocument.Parse(await resp.Content.ReadAsStringAsync());
                var login = doc.RootElement.GetProperty("login").GetString();
                var id = doc.RootElement.GetProperty("id").GetInt64();
                return (login ?? string.Empty, id);
            }
            catch (Exception ex) { _logger.LogError(ex, "GetUserInfoAsync failed"); return null; }
        }

        public async Task<bool> CreateGistAsync(string token, string filename, string content)
        {
            await Task.CompletedTask;
            return true;
        }
    }
}
