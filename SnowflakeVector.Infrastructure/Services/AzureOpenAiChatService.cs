using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.Extensions.Options;
using SnowflakeVector.Core.Options;
using SnowflakeVector.Core.Services;

namespace SnowflakeVector.Infrastructure.Services;

public sealed class AzureOpenAiChatService : IChatService
{
    private readonly HttpClient _httpClient;
    private readonly AzureOpenAiOptions _options;

    public AzureOpenAiChatService(HttpClient httpClient, IOptions<AzureOpenAiOptions> options)
    {
        _httpClient = httpClient;
        _options = options.Value;
    }

    public async Task<string> GetCompletionAsync(string systemPrompt, string userPrompt, CancellationToken cancellationToken = default)
    {
        var url = BuildUrl(_options.ChatDeployment, "chat/completions");
        using var request = new HttpRequestMessage(HttpMethod.Post, url);
        request.Headers.Add("api-key", _options.ApiKey);

        request.Content = JsonContent.Create(new
        {
            model = _options.ChatModel,
            max_tokens = _options.MaxTokens,
            temperature = 0,
            messages = new object[]
            {
                new { role = "system", content = systemPrompt },
                new { role = "user", content = userPrompt }
            }
        });

        using var response = await _httpClient.SendAsync(request, cancellationToken);
        var body = await response.Content.ReadAsStringAsync(cancellationToken);

        if (!response.IsSuccessStatusCode)
        {
            throw new HttpRequestException($"Azure OpenAI chat request failed ({(int)response.StatusCode}): {body}");
        }

        using var document = JsonDocument.Parse(body);
        var answer = document.RootElement
            .GetProperty("choices")[0]
            .GetProperty("message")
            .GetProperty("content")
            .GetString();

        return answer ?? string.Empty;
    }

    private string BuildUrl(string deployment, string operation)
    {
        var endpoint = _options.Endpoint.TrimEnd('/');
        return $"{endpoint}/openai/deployments/{deployment}/{operation}?api-version={_options.ApiVersion}";
    }
}
