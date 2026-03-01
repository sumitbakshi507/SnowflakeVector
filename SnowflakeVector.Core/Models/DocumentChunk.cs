namespace SnowflakeVector.Core.Models;

public sealed record DocumentChunk(
    string Content,
    string Source,
    int Page,
    IReadOnlyDictionary<string, string>? Metadata = null);
