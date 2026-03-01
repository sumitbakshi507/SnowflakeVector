namespace SnowflakeVector.Core.Options;

public sealed class SnowflakeOptions
{
    public string Account { get; set; } = string.Empty;
    public string UserEmail { get; set; } = string.Empty;
    public string Role { get; set; } = string.Empty;
    public string Database { get; set; } = string.Empty;
    public string Warehouse { get; set; } = string.Empty;
    public string DefaultTableName { get; set; } = "LLM_PDF_EXAMPLE";
}
