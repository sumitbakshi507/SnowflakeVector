using System.Globalization;
using System.Text.Json;
using System.Text.RegularExpressions;
using Microsoft.Extensions.Options;
using Snowflake.Data.Client;
using SnowflakeVector.Core.Models;
using SnowflakeVector.Core.Options;
using SnowflakeVector.Core.Services;

namespace SnowflakeVector.Infrastructure.Services;

public sealed class SnowflakeVectorRepository : IVectorRepository
{
    private static readonly Regex IdentifierRegex = new("^[A-Za-z_][A-Za-z0-9_$]*$", RegexOptions.Compiled);
    private readonly SnowflakeOptions _options;

    public SnowflakeVectorRepository(IOptions<SnowflakeOptions> options)
    {
        _options = options.Value;
    }

    public Task TruncateAsync(string tableName, CancellationToken cancellationToken = default)
    {
        var validatedTable = ValidateTableName(tableName);
        var sql = $"TRUNCATE TABLE {validatedTable};";

        using var connection = CreateConnection();
        connection.Open();
        using var command = connection.CreateCommand();
        command.CommandText = sql;
        command.ExecuteNonQuery();

        return Task.CompletedTask;
    }

    public Task UpsertChunkAsync(string tableName, DocumentChunk chunk, IReadOnlyList<float> embedding, CancellationToken cancellationToken = default)
    {
        var validatedTable = ValidateTableName(tableName);
        var embeddingJson = JsonSerializer.Serialize(embedding);
        var metadata = new Dictionary<string, object?>
        {
            ["source"] = chunk.Source,
            ["page"] = chunk.Page
        };

        if (chunk.Metadata is not null)
        {
            foreach (var item in chunk.Metadata)
            {
                metadata[item.Key] = item.Value;
            }
        }

        var metadataJson = JsonSerializer.Serialize(metadata);
        var sql = $@"
INSERT INTO {validatedTable}
    (CONTENT, CONTENT_VECTOR, METADATA, SOURCE, CREATE_DT)
SELECT
    '{EscapeSql(chunk.Content)}',
    PARSE_JSON('{EscapeSql(embeddingJson)}')::VECTOR(FLOAT,{embedding.Count}),
    PARSE_JSON('{EscapeSql(metadataJson)}'),
    '{EscapeSql(chunk.Source)}',
    CURRENT_DATE();";

        using var connection = CreateConnection();
        connection.Open();
        using var command = connection.CreateCommand();
        command.CommandText = sql;
        command.ExecuteNonQuery();

        return Task.CompletedTask;
    }

    public Task<IReadOnlyList<RetrievedChunk>> SimilaritySearchAsync(
        string tableName,
        IReadOnlyList<float> queryEmbedding,
        double minSimilarity = 0.5,
        int topK = 5,
        CancellationToken cancellationToken = default)
    {
        var validatedTable = ValidateTableName(tableName);
        var embeddingJson = JsonSerializer.Serialize(queryEmbedding);
        var sql = $@"
SELECT CONTENT, SOURCE, PAGE, SIMILARITY
FROM (
    SELECT
        CONTENT,
        SOURCE,
        TRY_TO_NUMBER(METADATA:page) AS PAGE,
        VECTOR_COSINE_SIMILARITY(
            CONTENT_VECTOR,
            PARSE_JSON('{EscapeSql(embeddingJson)}')::VECTOR(FLOAT,{queryEmbedding.Count})
        ) AS SIMILARITY
    FROM {validatedTable}
)
WHERE SIMILARITY >= {minSimilarity.ToString(CultureInfo.InvariantCulture)}
ORDER BY SIMILARITY DESC
LIMIT {topK};";

        var results = new List<RetrievedChunk>();

        using var connection = CreateConnection();
        connection.Open();
        using var command = connection.CreateCommand();
        command.CommandText = sql;
        using var reader = command.ExecuteReader();

        while (reader.Read())
        {
            var content = reader.GetString(0);
            var source = reader.GetString(1);
            var page = reader.IsDBNull(2) ? 0 : Convert.ToInt32(reader.GetValue(2), CultureInfo.InvariantCulture);
            var similarity = reader.IsDBNull(3) ? 0d : Convert.ToDouble(reader.GetValue(3), CultureInfo.InvariantCulture);

            var chunk = new DocumentChunk(content, source, page);
            results.Add(new RetrievedChunk(chunk, similarity));
        }

        return Task.FromResult<IReadOnlyList<RetrievedChunk>>(results);
    }

    private SnowflakeDbConnection CreateConnection()
    {
        if (string.IsNullOrWhiteSpace(_options.Account) ||
            string.IsNullOrWhiteSpace(_options.UserEmail) ||
            string.IsNullOrWhiteSpace(_options.Database) ||
            string.IsNullOrWhiteSpace(_options.Warehouse))
        {
            throw new InvalidOperationException("Snowflake options are incomplete. Configure Account, UserEmail, Database, and Warehouse.");
        }

        var connection = new SnowflakeDbConnection
        {
            ConnectionString =
                $"account={_options.Account};" +
                $"user={_options.UserEmail};" +
                "authenticator=externalbrowser;" +
                $"role={_options.Role};" +
                $"db={_options.Database};" +
                $"warehouse={_options.Warehouse};"
        };

        return connection;
    }

    private static string ValidateTableName(string tableName)
    {
        if (string.IsNullOrWhiteSpace(tableName))
        {
            throw new ArgumentException("Table name is required.", nameof(tableName));
        }

        var segments = tableName.Split('.', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
        if (segments.Length is 0 or > 3)
        {
            throw new ArgumentException("Table name must be in TABLE, SCHEMA.TABLE, or DATABASE.SCHEMA.TABLE format.", nameof(tableName));
        }

        if (segments.Any(segment => !IdentifierRegex.IsMatch(segment)))
        {
            throw new ArgumentException("Table name contains unsupported characters.", nameof(tableName));
        }

        return string.Join('.', segments);
    }

    private static string EscapeSql(string input)
    {
        return input.Replace("'", "''");
    }
}
