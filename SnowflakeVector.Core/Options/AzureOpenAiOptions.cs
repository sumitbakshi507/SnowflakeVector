namespace SnowflakeVector.Core.Options;

public sealed class AzureOpenAiOptions
{
    public string Endpoint { get; set; } = string.Empty;
    public string ApiKey { get; set; } = string.Empty;
    public string ApiVersion { get; set; } = "2024-02-01";
    public string EmbeddingDeployment { get; set; } = "text-embedding-ada-002";
    public string EmbeddingModel { get; set; } = "text-embedding-ada-002";
    public string ChatModel { get; set; } = "gpt-4-32k";
    public string ChatDeployment { get; set; } = "gpt-4-32k";
    public int MaxTokens { get; set; } = 9000;
}
