using InteractiveCodeEditor.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace InteractiveCodeEditor.Api.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> opts) : base(opts) { }
        public DbSet<User> Users => Set<User>();
        public DbSet<RefreshToken> RefreshTokens => Set<RefreshToken>();
        public DbSet<Challenge> Challenges => Set<Challenge>();
        public DbSet<ChallengeTestCase> ChallengeTestCases => Set<ChallengeTestCase>();
        public DbSet<Submission> Submissions => Set<Submission>();
        public DbSet<SubmissionResult> SubmissionResults => Set<SubmissionResult>();
        public DbSet<GitHubConnection> GitHubConnections => Set<GitHubConnection>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<User>().HasIndex(u => u.Username).IsUnique();
            modelBuilder.Entity<User>().HasIndex(u => u.Email).IsUnique();
            modelBuilder.Entity<ChallengeTestCase>().HasOne<Challenge>().WithMany(c => c.TestCases).HasForeignKey("ChallengeId").OnDelete(DeleteBehavior.Cascade);
            base.OnModelCreating(modelBuilder);
        }
    }
}
