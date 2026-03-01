namespace SnowflakeVector.Core.Services;

public interface IChatService
{
    Task<string> GetCompletionAsync(string systemPrompt, string userPrompt, CancellationToken cancellationToken = default);
}
