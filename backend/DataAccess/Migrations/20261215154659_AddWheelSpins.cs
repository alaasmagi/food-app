using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace DataAccess.Migrations
{
    /// <inheritdoc />
    public partial class AddWheelSpins : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "WheelSpins",
                schema: "food",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    WheelName = table.Column<string>(type: "character varying(256)", maxLength: 256, nullable: false),
                    RestaurantName = table.Column<string>(type: "character varying(256)", maxLength: 256, nullable: false),
                    OfferText = table.Column<string>(type: "character varying(1024)", maxLength: 1024, nullable: true),
                    OfferPrice = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: true),
                    SpunAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    CreatedBy = table.Column<string>(type: "character varying(128)", maxLength: 128, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedBy = table.Column<string>(type: "character varying(128)", maxLength: 128, nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UserId = table.Column<Guid>(type: "uuid", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_WheelSpins", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_WheelSpins_UserId_SpunAtUtc",
                schema: "food",
                table: "WheelSpins",
                columns: new[] { "UserId", "SpunAtUtc" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "WheelSpins",
                schema: "food");
        }
    }
}
