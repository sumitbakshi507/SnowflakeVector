using SnowflakeVector.Core.Models;

namespace SnowflakeVector.Core.Services;

public interface IDocumentSplitter
{
    Task<IReadOnlyList<DocumentChunk>> SplitAsync(string filePath, CancellationToken cancellationToken = default);
}
