namespace SnowflakeVector.Core.Models;

public sealed record AnswerResult(
    string Question,
    string Answer,
    IReadOnlyList<RetrievedChunk> Context);
