# Interactive Code Editor - Full Production Backend (Generated)

This project is a full backend scaffold for an interactive coding challenge platform.

## Quickstart
1. Install .NET 8 SDK and dotnet-ef tool.
2. Update `appsettings.json` with your DB connection, GitHub keys, and `Jwt:Key`.
3. Run:
   - `dotnet restore`
   - `dotnet build InteractiveCodeEditor.Api.csproj`
   - `dotnet ef migrations add InitialCreate --project .\InteractiveCodeEditor.Api.csproj`
   - `dotnet ef database update --project .\InteractiveCodeEditor.Api.csproj`
   - `dotnet run --project .\InteractiveCodeEditor.Api.csproj`

Notes:
- Passwords are hashed with BCrypt.
- Executor service must be running at `CodeExecutor:Url`.
- JWT should be sent in the `Authorization` header as the raw token (no "Bearer ").
