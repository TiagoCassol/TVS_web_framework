using BeachTennis.Domain.Validation;

namespace BeachTennis.Domain.Entities;

public sealed class Quadra
{
    private Quadra() { }

    public int Id { get; private set; }
    public string Nome { get; private set; } = string.Empty;
    public bool Ativa { get; private set; } = true;
    /// <summary>Valor cobrado por hora de uso desta quadra.</summary>
    public decimal PrecoPorHora { get; private set; }

    public static Quadra Criar(string nome, decimal precoPorHora) =>
        new()
        {
            Nome = NormalizadorEntrada.NormalizarNomeQuadra(nome),
            PrecoPorHora = ValidarPreco(precoPorHora)
        };

    /// <param name="precoPorHora">Quando nulo, mantém o valor atual.</param>
    public void Atualizar(string? nome, bool ativa, decimal? precoPorHora = null)
    {
        Nome = NormalizadorEntrada.NormalizarNomeQuadra(nome);
        Ativa = ativa;
        if (precoPorHora is not null)
            PrecoPorHora = ValidarPreco(precoPorHora.Value);
    }

    public void Desativar() => Ativa = false;

    private static decimal ValidarPreco(decimal valor)
    {
        if (valor <= 0)
            throw new ArgumentException("O valor por hora da quadra deve ser maior que zero.");
        if (valor > 100_000m)
            throw new ArgumentException("O valor por hora da quadra é muito alto.");
        if (decimal.Round(valor, 2) != valor)
            throw new ArgumentException("O valor por hora da quadra deve ter no máximo 2 casas decimais.");
        return valor;
    }
}
