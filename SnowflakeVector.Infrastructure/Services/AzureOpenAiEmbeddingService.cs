using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.Extensions.Options;
using SnowflakeVector.Core.Options;
using SnowflakeVector.Core.Services;

namespace SnowflakeVector.Infrastructure.Services;

public sealed class AzureOpenAiEmbeddingService : IEmbeddingService
{
    private readonly HttpClient _httpClient;
    private readonly AzureOpenAiOptions _options;

    public AzureOpenAiEmbeddingService(HttpClient httpClient, IOptions<AzureOpenAiOptions> options)
    {
        _httpClient = httpClient;
        _options = options.Value;
    }

    public async Task<IReadOnlyList<float>> CreateEmbeddingAsync(string text, CancellationToken cancellationToken = default)
    {
        var url = BuildUrl(_options.EmbeddingDeployment, "embeddings");
        using var request = new HttpRequestMessage(HttpMethod.Post, url);
        request.Headers.Add("api-key", _options.ApiKey);

        request.Content = JsonContent.Create(new
        {
            input = text,
            model = _options.EmbeddingModel
        });

        using var response = await _httpClient.SendAsync(request, cancellationToken);
        var body = await response.Content.ReadAsStringAsync(cancellationToken);

        if (!response.IsSuccessStatusCode)
        {
            throw new HttpRequestException($"Azure OpenAI embedding request failed ({(int)response.StatusCode}): {body}");
        }

        using var document = JsonDocument.Parse(body);
        var embedding = document.RootElement
            .GetProperty("data")[0]
            .GetProperty("embedding")
            .EnumerateArray()
            .Select(x => x.GetSingle())
            .ToList();

        return embedding;
    }

    private string BuildUrl(string deployment, string operation)
    {
        var endpoint = _options.Endpoint.TrimEnd('/');
        return $"{endpoint}/openai/deployments/{deployment}/{operation}?api-version={_options.ApiVersion}";
    }
}
