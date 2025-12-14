using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace InteractiveCodeEditor.Api.Migrations
{
    public partial class AddChallengeTags : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Tags",
                table: "Challenges",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Tags",
                table: "Challenges");
        }
    }
}


