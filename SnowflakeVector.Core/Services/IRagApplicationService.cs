using SnowflakeVector.Core.Models;

namespace SnowflakeVector.Core.Services;

public interface IRagApplicationService
{
    Task IngestAsync(string filePath, string tableName, CancellationToken cancellationToken = default);
    Task<AnswerResult> AnswerAsync(string question, string tableName, CancellationToken cancellationToken = default);
}
