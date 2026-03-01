using SnowflakeVector.Core.Models;
using SnowflakeVector.Core.Services;
using UglyToad.PdfPig;

namespace SnowflakeVector.Infrastructure.Services;

public sealed class PdfDocumentSplitter : IDocumentSplitter
{
    private const int ChunkSize = 1500;
    private const int ChunkOverlap = 250;

    public Task<IReadOnlyList<DocumentChunk>> SplitAsync(string filePath, CancellationToken cancellationToken = default)
    {
        if (!File.Exists(filePath))
        {
            throw new FileNotFoundException("Input file was not found.", filePath);
        }

        var fileName = Path.GetFileName(filePath);

        if (Path.GetExtension(filePath).Equals(".txt", StringComparison.OrdinalIgnoreCase))
        {
            var text = File.ReadAllText(filePath);
            var txtChunks = SplitTextIntoChunks(text, fileName, 1, cancellationToken);

            return Task.FromResult<IReadOnlyList<DocumentChunk>>(txtChunks);
        }

        if (Path.GetExtension(filePath).Equals(".pdf", StringComparison.OrdinalIgnoreCase))
        {
            var chunks = new List<DocumentChunk>();

            using var document = PdfDocument.Open(filePath);
            foreach (var page in document.GetPages())
            {
                cancellationToken.ThrowIfCancellationRequested();
                var pageText = page.Text;

                if (string.IsNullOrWhiteSpace(pageText))
                {
                    continue;
                }

                var pageChunks = SplitTextIntoChunks(pageText, fileName, page.Number, cancellationToken);
                chunks.AddRange(pageChunks);
            }

            return Task.FromResult<IReadOnlyList<DocumentChunk>>(chunks);
        }

        throw new NotSupportedException("Only .pdf and .txt files are supported.");
    }

    private static IReadOnlyList<DocumentChunk> SplitTextIntoChunks(
        string text,
        string source,
        int page,
        CancellationToken cancellationToken)
    {
        var normalizedText = text.Replace("\r\n", "\n").Trim();
        if (string.IsNullOrWhiteSpace(normalizedText))
        {
            return [];
        }

        var chunks = new List<DocumentChunk>();
        var step = Math.Max(1, ChunkSize - ChunkOverlap);
        var chunkIndex = 0;

        for (var start = 0; start < normalizedText.Length; start += step)
        {
            cancellationToken.ThrowIfCancellationRequested();

            var length = Math.Min(ChunkSize, normalizedText.Length - start);
            var rawChunk = normalizedText.Substring(start, length);
            var chunkText = rawChunk.Trim();

            if (string.IsNullOrWhiteSpace(chunkText))
            {
                continue;
            }

            var metadata = new Dictionary<string, string>
            {
                ["chunkIndex"] = chunkIndex.ToString(),
                ["startOffset"] = start.ToString(),
                ["length"] = length.ToString()
            };

            chunks.Add(new DocumentChunk(chunkText, source, page, metadata));
            chunkIndex++;
        }

        return chunks;
    }
}
