using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BeachTennis.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AdicionarPrecoPorHoraQuadra : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // Quadras já cadastradas ficam com o preço que era usado para todas (R$ 100/h).
            migrationBuilder.AddColumn<decimal>(
                name: "PrecoPorHora",
                table: "Quadras",
                type: "TEXT",
                precision: 10,
                scale: 2,
                nullable: false,
                defaultValue: 100m);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "PrecoPorHora",
                table: "Quadras");
        }
    }
}
