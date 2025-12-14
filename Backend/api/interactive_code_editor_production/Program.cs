using System.Text;
using System.Text.Json.Serialization;
using InteractiveCodeEditor.Api.Data;
using InteractiveCodeEditor.Api.Middleware;
using InteractiveCodeEditor.Api.Repositories;
using InteractiveCodeEditor.Api.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;

var builder = WebApplication.CreateBuilder(args);
var configuration = builder.Configuration;

// --------------------------------------
// Database
// --------------------------------------
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(configuration.GetConnectionString("DefaultConnection")));

// --------------------------------------
// Repositories
// --------------------------------------
builder.Services.AddScoped<IUserRepository, UserRepository>();
builder.Services.AddScoped<IChallengeRepository, ChallengeRepository>();
builder.Services.AddScoped<ISubmissionRepository, SubmissionRepository>();
builder.Services.AddScoped<IGitHubRepository, GitHubRepository>();
builder.Services.AddScoped<IRefreshTokenRepository, RefreshTokenRepository>();

// --------------------------------------
// Services
// --------------------------------------
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<IUserService, UserService>();
builder.Services.AddScoped<IChallengeService, ChallengeService>();
builder.Services.AddScoped<ISubmissionService, SubmissionService>();
builder.Services.AddScoped<IJudge0Service, Judge0Service>();
builder.Services.AddScoped<IGithubService, GithubService>();
builder.Services.AddScoped<IGithubServiceInternal, GithubService>();
builder.Services.AddScoped<ITemplateService, TemplateService>();
builder.Services.AddScoped<ICloudinaryService, CloudinaryService>();

// --------------------------------------
// HTTP Clients
// --------------------------------------
builder.Services.AddHttpClient("Judge0", c =>
{
    c.BaseAddress = new Uri("https://ce.judge0.com/");
    c.Timeout = TimeSpan.FromSeconds(60);
});
builder.Services.AddHttpClient<IGithubService, GithubService>();
builder.Services.AddHttpClient<IGithubServiceInternal, GithubService>();

// --------------------------------------
// Controllers & JSON
// --------------------------------------
builder.Services
    .AddControllers()
    .AddJsonOptions(o =>
        o.JsonSerializerOptions.ReferenceHandler = ReferenceHandler.IgnoreCycles);

// --------------------------------------
// JWT Authentication
// --------------------------------------
var jwtKey = configuration["Jwt:Key"]
    ?? throw new InvalidOperationException("JWT Key is required");

var jwtIssuer = configuration["Jwt:Issuer"] ?? "InteractiveCodeEditor";
var jwtAudience = configuration["Jwt:Audience"] ?? "InteractiveCodeEditor";

var key = Encoding.UTF8.GetBytes(jwtKey);

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
.AddJwtBearer(options =>
{
    options.RequireHttpsMetadata = false; // IMPORTANT for Render
    options.SaveToken = true;
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuerSigningKey = true,
        IssuerSigningKey = new SymmetricSecurityKey(key),
        ValidateIssuer = true,
        ValidIssuer = jwtIssuer,
        ValidateAudience = true,
        ValidAudience = jwtAudience,
        ValidateLifetime = true,
        ClockSkew = TimeSpan.FromMinutes(5)
    };
});

builder.Services.AddAuthorization();

// --------------------------------------
// CORS (Frontend + Local)
// --------------------------------------
builder.Services.AddCors(options =>
{
    options.AddPolicy("Frontend", policy =>
    {
        policy
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowAnyOrigin();
    });
});

// --------------------------------------
// Swagger (Enable in Production)
// --------------------------------------
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(options =>
{
    options.AddSecurityDefinition("Bearer", new Microsoft.OpenApi.Models.OpenApiSecurityScheme
    {
        Name = "Authorization",
        Type = Microsoft.OpenApi.Models.SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT",
        In = Microsoft.OpenApi.Models.ParameterLocation.Header
    });

    options.AddSecurityRequirement(new Microsoft.OpenApi.Models.OpenApiSecurityRequirement
    {
        {
            new Microsoft.OpenApi.Models.OpenApiSecurityScheme
            {
                Reference = new Microsoft.OpenApi.Models.OpenApiReference
                {
                    Type = Microsoft.OpenApi.Models.ReferenceType.SecurityScheme,
                    Id = "Bearer"
                }
            },
            Array.Empty<string>()
        }
    });
});

var app = builder.Build();

// --------------------------------------
// Seed Data
// --------------------------------------
await DataSeeder.SeedAsync(app.Services);

// --------------------------------------
// Middleware Pipeline
// --------------------------------------
app.UseSwagger();
app.UseSwaggerUI();

app.UseMiddleware<GlobalExceptionMiddleware>();

// app.UseHttpsRedirection(); ❌ DO NOT use on Render

app.UseCors("Frontend");

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();
