using System.Text;
using SnowflakeVector.Core.Models;

namespace SnowflakeVector.Core.Services;

public sealed class RagApplicationService : IRagApplicationService
{
    private readonly IDocumentSplitter _documentSplitter;
    private readonly IEmbeddingService _embeddingService;
    private readonly IVectorRepository _vectorRepository;
    private readonly IChatService _chatService;

    public RagApplicationService(
        IDocumentSplitter documentSplitter,
        IEmbeddingService embeddingService,
        IVectorRepository vectorRepository,
        IChatService chatService)
    {
        _documentSplitter = documentSplitter;
        _embeddingService = embeddingService;
        _vectorRepository = vectorRepository;
        _chatService = chatService;
    }

    public async Task IngestAsync(string filePath, string tableName, CancellationToken cancellationToken = default)
    {
        var chunks = await _documentSplitter.SplitAsync(filePath, cancellationToken);
        await _vectorRepository.TruncateAsync(tableName, cancellationToken);

        foreach (var chunk in chunks)
        {
            var embedding = await _embeddingService.CreateEmbeddingAsync(chunk.Content, cancellationToken);
            await _vectorRepository.UpsertChunkAsync(tableName, chunk, embedding, cancellationToken);
        }
    }

    public async Task<AnswerResult> AnswerAsync(string question, string tableName, CancellationToken cancellationToken = default)
    {
        var queryEmbedding = await _embeddingService.CreateEmbeddingAsync(question, cancellationToken);
        var context = await _vectorRepository.SimilaritySearchAsync(tableName, queryEmbedding, cancellationToken: cancellationToken);

        if (context.Count == 0)
        {
            return new AnswerResult(question, "I don't know based on the current indexed content.", context);
        }

        var contextBuilder = new StringBuilder();
        foreach (var item in context)
        {
            contextBuilder.AppendLine(item.Chunk.Content);
            contextBuilder.AppendLine();
        }

        const string systemPrompt = "Use the provided context to answer the question. If the answer is not in the context, say you don't know.";
        var userPrompt = $"Context:\n{contextBuilder}\nQuestion: {question}";
        var answer = await _chatService.GetCompletionAsync(systemPrompt, userPrompt, cancellationToken);

        return new AnswerResult(question, answer, context);
    }
}
