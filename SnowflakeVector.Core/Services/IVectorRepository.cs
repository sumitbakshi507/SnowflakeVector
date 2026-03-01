using SnowflakeVector.Core.Models;

namespace SnowflakeVector.Core.Services;

public interface IVectorRepository
{
    Task TruncateAsync(string tableName, CancellationToken cancellationToken = default);
    Task UpsertChunkAsync(string tableName, DocumentChunk chunk, IReadOnlyList<float> embedding, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<RetrievedChunk>> SimilaritySearchAsync(
        string tableName,
        IReadOnlyList<float> queryEmbedding,
        double minSimilarity = 0.5,
        int topK = 5,
        CancellationToken cancellationToken = default);
}
