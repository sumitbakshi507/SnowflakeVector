namespace SnowflakeVector.Core.Models;

public sealed record RetrievedChunk(
    DocumentChunk Chunk,
    double Similarity);
